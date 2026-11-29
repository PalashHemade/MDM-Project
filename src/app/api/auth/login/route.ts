import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { issueTokenPair, pruneRefreshTokens } from "@/lib/auth/tokens";
import { setAuthCookies } from "@/lib/auth/cookies";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

// A valid bcrypt hash (cost 12) of a random string. Comparing against it when
// the email doesn't exist keeps response time the same as a wrong password,
// so login timing can't be used to discover which emails have accounts.
const DUMMY_HASH = "$2b$12$aidpv4OPkEhmnNwnGkT77OpoftyqwnCjqiNEBbkLOGGHVQ0cFIomm";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  // Case-insensitive so accounts created before emails were normalized still match.
  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  await pruneRefreshTokens(user.id);
  const { accessToken, refreshToken } = await issueTokenPair(user.id, user.email);

  const res = NextResponse.json({ user: { id: user.id, email: user.email } });
  setAuthCookies(res, accessToken, refreshToken);
  return res;
}
