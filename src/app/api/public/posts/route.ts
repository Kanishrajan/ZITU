import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/db/supabase";

export async function GET() {
  const sb = createSupabaseServiceClient();
  const { data, error } = await sb
    .from("posts")
    .select("id, kind, title, body, media_urls, created_at, author_user_id")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

