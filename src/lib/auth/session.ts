import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyAccessToken } from "./jwt";
import { ACCESS_COOKIE } from "./cookies";

/** Reads and verifies the access token cookie. Returns null if missing/invalid/expired. */
export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  try {
    return verifyAccessToken(token).sub;
  } catch {
    return null;
  }
}

/**
 * True only when the token is valid AND the account still exists. Used by the
 * login/signup pages to decide whether to bounce to the dashboard — checking
 * the token alone would loop forever (dashboard → /login → dashboard) for a
 * deleted account whose token hasn't expired yet.
 */
export async function hasActiveSession(): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  return Boolean(profile);
}
