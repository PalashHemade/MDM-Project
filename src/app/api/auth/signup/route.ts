import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/lib/auth/password";
import { issueTokenPair } from "@/lib/auth/tokens";
import { setAuthCookies } from "@/lib/auth/cookies";

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
  name: z.string().trim().min(1).max(120),
});

const duplicateEmail = () =>
  NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { email, password, name } = parsed.data;

  // Case-insensitive so "Anna@x.com" can't register next to a pre-existing "anna@x.com".
  const existing = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (existing) return duplicateEmail();

  const passwordHash = await hashPassword(password);

  let user;
  try {
    user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: { create: { name } },
      },
    });
  } catch (err) {
    // Two simultaneous signups with the same email: the unique index catches the loser.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return duplicateEmail();
    throw err;
  }

  const { accessToken, refreshToken } = await issueTokenPair(user.id, user.email);

  const res = NextResponse.json({ user: { id: user.id, email: user.email } }, { status: 201 });
  setAuthCookies(res, accessToken, refreshToken);
  return res;
}
