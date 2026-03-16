import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { getRefreshTokenFromCookies, setAuthCookies } from "@/server/auth/cookies";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/server/auth/jwt";
import { sha256Base64Url } from "@/server/security/token";

export async function POST() {
  const refresh = await getRefreshTokenFromCookies();
  if (!refresh) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  let payload: { sub: string; sid: string };
  try {
    const p = await verifyRefreshToken(refresh);
    payload = { sub: p.sub, sid: p.sid };
  } catch {
    return NextResponse.json({ error: "INVALID_REFRESH" }, { status: 401 });
  }

  const sb = createSupabaseServiceClient();
  const refreshHash = sha256Base64Url(refresh);

  const { data: ses, error } = await sb
    .from("auth_sessions")
    .select("id, user_id, revoked_at")
    .eq("id", payload.sid)
    .eq("user_id", payload.sub)
    .eq("refresh_token_hash", refreshHash)
    .maybeSingle();

  if (error || !ses || ses.revoked_at) {
    return NextResponse.json({ error: "REFRESH_REVOKED" }, { status: 401 });
  }

  const { data: user } = await sb.from("users").select("id, role").eq("id", payload.sub).maybeSingle();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  // Rotate refresh token
  const nextRefresh = await signRefreshToken({ sub: payload.sub, sid: payload.sid });
  const nextHash = sha256Base64Url(nextRefresh);
  await sb.from("auth_sessions").update({ refresh_token_hash: nextHash }).eq("id", payload.sid);

  const accessToken = await signAccessToken({ sub: user.id, role: user.role, sid: payload.sid });
  await setAuthCookies({ accessToken, refreshToken: nextRefresh });

  return NextResponse.json({ ok: true });
}

