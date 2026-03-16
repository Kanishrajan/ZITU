import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { clearAuthCookies, getRefreshTokenFromCookies } from "@/server/auth/cookies";
import { verifyRefreshToken } from "@/server/auth/jwt";

export async function POST() {
  const refresh = await getRefreshTokenFromCookies();
  if (refresh) {
    try {
      const payload = await verifyRefreshToken(refresh);
      const sb = createSupabaseServiceClient();
      await sb
        .from("auth_sessions")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", payload.sid)
        .eq("user_id", payload.sub);
    } catch {
      // ignore
    }
  }

  await clearAuthCookies();
  return NextResponse.json({ ok: true });
}

