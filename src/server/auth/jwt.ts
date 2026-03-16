import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/env";

type Role = "customer" | "business" | "delivery" | "admin";

export type AccessTokenClaims = {
  sub: string;
  role: Role;
  sid: string;
};

function enc(secret: string) {
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(claims: AccessTokenClaims) {
  return new SignJWT({ role: claims.role, sid: claims.sid })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(enc(env.AUTH_JWT_SECRET));
}

export async function signRefreshToken(params: { sub: string; sid: string }) {
  return new SignJWT({ sid: params.sid })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(params.sub)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(enc(env.AUTH_REFRESH_SECRET));
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, enc(env.AUTH_JWT_SECRET));
  return payload as unknown as {
    sub: string;
    role: Role;
    sid: string;
    exp: number;
  };
}

export async function verifyRefreshToken(token: string) {
  const { payload } = await jwtVerify(token, enc(env.AUTH_REFRESH_SECRET));
  return payload as unknown as { sub: string; sid: string; exp: number };
}

