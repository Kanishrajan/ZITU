import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { requireAuth } from "@/server/auth/require-auth";
import { randomId } from "@/server/security/token";

const schema = z.object({
  kind: z.enum(["update", "offer", "announcement", "launch"]),
  title: z.string().min(2).max(140),
  body: z.string().min(2).max(2000),
});

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.res;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.issues }, { status: 400 });
  }

  const sb = createSupabaseServiceClient();
  const id = randomId("pst");
  const { error } = await sb.from("posts").insert({
    id,
    author_user_id: auth.user.userId,
    kind: parsed.data.kind,
    title: parsed.data.title,
    body: parsed.data.body,
    media_urls: [],
  });
  if (error) return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, id });
}

