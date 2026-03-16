import Link from "next/link";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function BusinessDashboardPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Business Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Seller controls: listings, auctions, inventory, orders, inquiries, reviews, analytics, verification, and notifications.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Listings & inventory</CardTitle>
              <CardDescription>Stock, pricing, and visibility</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Publish products/services; update stock safely; protect against parameter tampering via server validation.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Auctions</CardTitle>
              <CardDescription>Start/reserve/increments + monitoring</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">Create bulk deals and transparent bidding flows.</div>
              <Button asChild variant="outline">
                <Link href="/auctions">Open</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Payments & payouts</CardTitle>
              <CardDescription>Stripe/Razorpay hooks + verification</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Webhook verification, transaction logs, refund requests, and fraud signals are tracked for admins.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

