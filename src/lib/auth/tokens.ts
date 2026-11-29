import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_TOKEN_TTL_MS,
} from "./jwt";
import { hashToken } from "./tokenHash";

/**
 * A rotated token presented again within this window is treated as a benign
 * concurrent request (e.g. two tabs, or a page load plus a prefetch racing
 * each other with the same cookie), not as theft. Outside it, reuse revokes
 * every session for the user.
 */
const ROTATION_GRACE_MS = 30 * 1000;

export async function issueTokenPair(userId: string, email: string, tokenId: string = randomUUID()) {
  const accessToken = signAccessToken({ sub: userId, email });

  const refreshToken = signRefreshToken({ sub: userId, jti: tokenId });
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await prisma.refreshToken.create({
    data: { id: tokenId, userId, tokenHash: hashToken(refreshToken), expiresAt },
  });

  return { accessToken, refreshToken, tokenId };
}

/** Housekeeping: drop this user's refresh tokens that can never be used again. */
export async function pruneRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({
    where: {
      userId,
      OR: [
        { expiresAt: { lt: new Date() } },
        { revokedAt: { lt: new Date(Date.now() - REFRESH_TOKEN_TTL_MS) } },
      ],
    },
  });
}

/**
 * Verifies and rotates a refresh token: the old one is marked revoked and
 * linked to its replacement. Reuse of an already-revoked token (outside the
 * short concurrency grace window) is treated as a theft signal and revokes
 * every active session for that user.
 */
export async function rotateRefreshToken(refreshTokenRaw: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshTokenRaw);
  } catch {
    return null;
  }

  const existing = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });
  if (!existing || existing.userId !== payload.sub) return null;
  if (existing.tokenHash !== hashToken(refreshTokenRaw)) return null;
  if (existing.expiresAt < new Date()) return null;

  const user = await prisma.user.findUnique({ where: { id: existing.userId } });
  if (!user) return null;

  // Atomically claim the token: only one concurrent request can flip
  // revokedAt from null, so a token can't be rotated twice. replacedById is
  // written in the same update so a rotated token is distinguishable from a
  // logged-out one (logout sets revokedAt only).
  const nextTokenId = randomUUID();
  const claimed = await prisma.refreshToken.updateMany({
    where: { id: existing.id, revokedAt: null },
    data: { revokedAt: new Date(), replacedById: nextTokenId },
  });

  if (claimed.count === 0) {
    const current = await prisma.refreshToken.findUnique({ where: { id: existing.id } });
    const recentlyRotated =
      Boolean(current?.revokedAt && current.replacedById) &&
      Date.now() - current!.revokedAt!.getTime() < ROTATION_GRACE_MS;

    if (!recentlyRotated) {
      await prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return null;
    }
    // Concurrent request lost the race — give it its own fresh pair.
    const next = await issueTokenPair(user.id, user.email);
    return { accessToken: next.accessToken, refreshToken: next.refreshToken, user };
  }

  const next = await issueTokenPair(user.id, user.email, nextTokenId);
  return { accessToken: next.accessToken, refreshToken: next.refreshToken, user };
}

export async function revokeRefreshToken(refreshTokenRaw: string): Promise<void> {
  try {
    const payload = verifyRefreshToken(refreshTokenRaw);
    await prisma.refreshToken.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Invalid/expired token — nothing in the DB to revoke, cookies get cleared regardless.
  }
}
