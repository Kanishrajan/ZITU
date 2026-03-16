import "server-only";
import { NextResponse } from "next/server";
import { getAccessTokenFromCookies } from "@/server/auth/cookies";
import { verifyAccessToken } from "@/server/auth/jwt";

export type AuthedUser = {
  userId: string;
  role: "customer" | "business" | "delivery" | "admin";
  sessionId: string;
};

export async function requireAuth() {
  const token = await getAccessTokenFromCookies();
  if (!token) return { ok: false as const, res: NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }) };
  try {
    const payload = await verifyAccessToken(token);
    return {
      ok: true as const,
      user: { userId: payload.sub, role: payload.role, sessionId: payload.sid } satisfies AuthedUser,
    };
  } catch {
    return { ok: false as const, res: NextResponse.json({ error: "INVALID_TOKEN" }, { status: 401 }) };
  }
}

export function requireRole(user: AuthedUser, roles: AuthedUser["role"][]) {
  if (!roles.includes(user.role)) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
  return null;
}

