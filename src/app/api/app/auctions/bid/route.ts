import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { requireAuth } from "@/server/auth/require-auth";
import { randomId } from "@/server/security/token";

const schema = z.object({
  auctionId: z.string().min(5),
  amount: z.number().finite().min(0).max(1_000_000_000),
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
  const now = new Date();

  const { data: auction, error: aErr } = await sb
    .from("auctions")
    .select("id, owner_user_id, start_bid, min_increment, starts_at, ends_at, status, reserve_price")
    .eq("id", parsed.data.auctionId)
    .maybeSingle();
  if (aErr || !auction) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  if (auction.owner_user_id === auth.user.userId) {
    return NextResponse.json({ error: "BIDDER_NOT_ALLOWED" }, { status: 403 });
  }

  const startsAt = new Date(auction.starts_at);
  const endsAt = new Date(auction.ends_at);
  if (now < startsAt) return NextResponse.json({ error: "AUCTION_NOT_STARTED" }, { status: 400 });
  if (now >= endsAt) return NextResponse.json({ error: "AUCTION_ENDED" }, { status: 400 });

  if (auction.status !== "live") {
    await sb.from("auctions").update({ status: "live" }).eq("id", auction.id);
  }

  // Anti-spam: throttle per user per auction (simple)
  const { data: lastBid } = await sb
    .from("bids")
    .select("created_at")
    .eq("auction_id", auction.id)
    .eq("bidder_user_id", auth.user.userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastBid) {
    const last = new Date(lastBid.created_at).getTime();
    if (Date.now() - last < 2000) {
      return NextResponse.json({ error: "TOO_FAST" }, { status: 429 });
    }
  }

  const { data: highest } = await sb
    .from("bids")
    .select("amount")
    .eq("auction_id", auction.id)
    .order("amount", { ascending: false })
    .limit(1)
    .maybeSingle();

  const current = highest ? Number(highest.amount) : Number(auction.start_bid);
  const minNext = current + Number(auction.min_increment);
  if (parsed.data.amount < minNext) {
    return NextResponse.json(
      { error: "BID_TOO_LOW", minNext },
      { status: 400 },
    );
  }

  const bidId = randomId("bid");
  const { error: bErr } = await sb.from("bids").insert({
    id: bidId,
    auction_id: auction.id,
    bidder_user_id: auth.user.userId,
    amount: parsed.data.amount,
  });
  if (bErr) return NextResponse.json({ error: "DB_ERROR", detail: bErr.message }, { status: 500 });

  // Notification for outbid users (simplified: notify previous highest bidder if exists)
  const { data: prevHighestBid } = await sb
    .from("bids")
    .select("bidder_user_id, amount")
    .eq("auction_id", auction.id)
    .order("amount", { ascending: false })
    .limit(2);
  if (prevHighestBid && prevHighestBid.length === 2) {
    const prev = prevHighestBid[1];
    if (prev.bidder_user_id && prev.bidder_user_id !== auth.user.userId) {
      await sb.from("notifications").insert({
        id: randomId("ntf"),
        user_id: prev.bidder_user_id,
        type: "auction.outbid",
        title: "You were outbid",
        body: `New highest bid: ${parsed.data.amount}.`,
      });
    }
  }

  return NextResponse.json({ ok: true, bidId });
}

