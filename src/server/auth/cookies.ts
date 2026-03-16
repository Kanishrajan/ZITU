import "server-only";
import { cookies } from "next/headers";

const ACCESS_COOKIE = "zitu_access";
const REFRESH_COOKIE = "zitu_refresh";

export async function setAuthCookies(params: { accessToken: string; refreshToken: string }) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, params.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 15,
  });
  jar.set(REFRESH_COOKIE, params.refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAuthCookies() {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 0 });
}

export async function getAccessTokenFromCookies() {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRefreshTokenFromCookies() {
  const jar = await cookies();
  return jar.get(REFRESH_COOKIE)?.value ?? null;
}

