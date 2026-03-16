import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { verifyPassword } from "@/server/auth/password";
import { randomId, sha256Base64Url } from "@/server/security/token";
import { signAccessToken, signRefreshToken } from "@/server/auth/jwt";
import { setAuthCookies } from "@/server/auth/cookies";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

const MAX_FAILS = 7;
const LOCK_MINUTES = 15;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const sb = createSupabaseServiceClient();

  const { data: user, error } = await sb
    .from("users")
    .select("id, role, password_hash, failed_login_count, locked_until")
    .eq("email", email)
    .maybeSingle();

  if (error || !user) {
    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    return NextResponse.json(
      { error: "ACCOUNT_LOCKED", lockedUntil: user.locked_until },
      { status: 423 },
    );
  }

  const ok = await verifyPassword(user.password_hash, parsed.data.password).catch(
    () => false,
  );

  if (!ok) {
    const nextFails = (user.failed_login_count ?? 0) + 1;
    const lockedUntil =
      nextFails >= MAX_FAILS
        ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString()
        : null;

    await sb
      .from("users")
      .update({
        failed_login_count: nextFails,
        locked_until: lockedUntil,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  await sb
    .from("users")
    .update({
      failed_login_count: 0,
      locked_until: null,
      last_login_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  const sessionId = randomId("ses");
  const refreshToken = await signRefreshToken({ sub: user.id, sid: sessionId });
  const refreshHash = sha256Base64Url(refreshToken);

  const { error: sesErr } = await sb.from("auth_sessions").insert({
    id: sessionId,
    user_id: user.id,
    refresh_token_hash: refreshHash,
    created_at: new Date().toISOString(),
    revoked_at: null,
  });
  if (sesErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: sesErr.message }, { status: 500 });
  }

  const accessToken = await signAccessToken({ sub: user.id, role: user.role, sid: sessionId });
  await setAuthCookies({ accessToken, refreshToken });

  return NextResponse.json({ ok: true, userId: user.id, role: user.role });
}

