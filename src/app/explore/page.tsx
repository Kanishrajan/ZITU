"use client";

import * as React from "react";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Listing = {
  id: string;
  type: "product" | "service" | "bulk_deal";
  title: string;
  description: string;
  price: number | null;
  currency: string;
  stock: number | null;
  created_at: string;
};

export default function ExplorePage() {
  const [items, setItems] = React.useState<Listing[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      const res = await fetch("/api/public/listings", { cache: "no-store" });
      const data: unknown = await res.json().catch(() => null);
      const items =
        data && typeof data === "object" && "items" in data
          ? ((data as { items: Listing[] }).items ?? [])
          : [];
      setItems(items);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Explore Marketplace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            This is the live marketplace where products, services, offers, and bulk deals flow dynamically from businesses to users.
          </p>
        </div>

        {loading ? (
          <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">Loading listings…</div>
        ) : items.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
            No listings yet. After DB setup, sellers can publish inventory and users will see it here instantly.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((x) => (
              <Card key={x.id} className="p-0 hover:brightness-110 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base">{x.title}</CardTitle>
                    <Badge variant={x.type === "service" ? "accent" : x.type === "bulk_deal" ? "primary" : "default"}>
                      {x.type.replace("_", " ")}
                    </Badge>
                  </div>
                  <CardDescription>{new Date(x.created_at).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-3">{x.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="font-semibold">
                      {x.price == null ? "Quote" : `${x.currency} ${x.price}`}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {x.stock == null ? "On-demand" : `${x.stock} in stock`}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

