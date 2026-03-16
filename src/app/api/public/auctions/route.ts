import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/db/supabase";

export async function GET() {
  const sb = createSupabaseServiceClient();
  const { data: auctions, error } = await sb
    .from("auctions")
    .select(
      "id, title, description, images, start_bid, reserve_price, min_increment, starts_at, ends_at, status, owner_user_id, winner_user_id, winning_bid, created_at",
    )
    .in("status", ["scheduled", "live"])
    .order("ends_at", { ascending: true })
    .limit(40);
  if (error) return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });

  const ids = (auctions ?? []).map((a) => a.id);
  const highestByAuction: Record<string, number> = {};
  if (ids.length) {
    const { data: bids } = await sb
      .from("bids")
      .select("auction_id, amount")
      .in("auction_id", ids)
      .order("amount", { ascending: false })
      .limit(200);
    for (const b of bids ?? []) {
      if (highestByAuction[b.auction_id] == null) highestByAuction[b.auction_id] = Number(b.amount);
    }
  }

  return NextResponse.json({
    items: (auctions ?? []).map((a) => ({
      ...a,
      highest_bid: highestByAuction[a.id] ?? null,
    })),
  });
}

