import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/db/supabase";

export async function GET() {
  const sb = createSupabaseServiceClient();
  const { data, error } = await sb
    .from("listings")
    .select("id, type, title, description, price, currency, stock, images, is_active, created_at, owner_user_id")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

