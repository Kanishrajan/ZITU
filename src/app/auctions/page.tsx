"use client";

import * as React from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Auction = {
  id: string;
  title: string;
  description: string;
  start_bid: number;
  reserve_price: number | null;
  min_increment: number;
  starts_at: string;
  ends_at: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  highest_bid: number | null;
};

function msLeft(endsAt: string) {
  return Math.max(0, new Date(endsAt).getTime() - Date.now());
}

function formatLeft(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`;
}

export default function AuctionsPage() {
  const [items, setItems] = React.useState<Auction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [bid, setBid] = React.useState<Record<string, string>>({});

  const load = React.useCallback(async () => {
    const res = await fetch("/api/public/auctions", { cache: "no-store" });
    const data: unknown = await res.json().catch(() => null);
    const items =
      data && typeof data === "object" && "items" in data
        ? ((data as { items: Auction[] }).items ?? [])
        : [];
    setItems(items);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    void load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  React.useEffect(() => {
    const t = setInterval(() => setItems((x) => [...x]), 1000);
    return () => clearInterval(t);
  }, []);

  async function placeBid(auctionId: string) {
    const amount = Number(bid[auctionId]);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Invalid bid amount");
      return;
    }
    const res = await fetch("/api/app/auctions/bid", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ auctionId, amount }),
    });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err =
        data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : "Login required.";
      const minNext =
        data && typeof data === "object" && "minNext" in data ? Number((data as { minNext: unknown }).minNext) : null;
      toast.error("Bid rejected", {
        description:
          err === "BID_TOO_LOW" && minNext != null ? `Minimum next bid: ${minNext}` : err,
      });
      return;
    }
    toast.success("Bid placed");
    setBid((x) => ({ ...x, [auctionId]: "" }));
    await load();
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Bidding / Auctions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Transparent auctions with min increment, reserve price, anti-spam throttling, and live bid visibility.
          </p>
        </div>

        {loading ? (
          <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">Loading auctions…</div>
        ) : items.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
            No live auctions yet. After DB setup, businesses can create auctions and users can bid here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((a) => {
              const left = msLeft(a.ends_at);
              const current = a.highest_bid ?? a.start_bid;
              const minNext = current + a.min_increment;

              return (
                <Card key={a.id} className="p-0">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{a.title}</CardTitle>
                      <Badge variant={a.status === "live" ? "success" : "default"}>{a.status}</Badge>
                    </div>
                    <CardDescription>
                      Ends in <span className="font-mono text-foreground">{formatLeft(left)}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-3">{a.description}</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="glass rounded-xl p-3">
                        <div className="text-xs text-muted-foreground">Highest bid</div>
                        <div className="font-semibold">{current}</div>
                      </div>
                      <div className="glass rounded-xl p-3">
                        <div className="text-xs text-muted-foreground">Minimum next bid</div>
                        <div className="font-semibold">{minNext}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <Input
                        value={bid[a.id] ?? ""}
                        onChange={(e) => setBid((x) => ({ ...x, [a.id]: e.target.value }))}
                        placeholder={`Bid ≥ ${minNext}`}
                      />
                      <Button className="neon-ring" onClick={() => placeBid(a.id)} disabled={left === 0}>
                        Bid
                      </Button>
                    </div>

                    <div className="text-[11px] text-muted-foreground">
                      Bid rules: starting bid + minimum increment. Reserve price is{" "}
                      {a.reserve_price == null ? "not set" : "set"} (winner only if reserve is met).
                      Anti-fraud: owner cannot bid; user throttled; admin monitors suspicious patterns.
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

