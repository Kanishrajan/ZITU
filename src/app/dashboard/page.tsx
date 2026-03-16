import Link from "next/link";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">User Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your activity hub: orders, payments, bids, chats, reviews, recommendations, and account settings.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Orders & tracking</CardTitle>
              <CardDescription>Timeline-based status updates</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Created → Paid → Processing → Shipped → Delivered. Delivery partner updates are audited.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Bids</CardTitle>
              <CardDescription>Won/lost tracking + outbid alerts</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              See bid history, timestamps, and transparent winner logic with reserve price support.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Security settings</CardTitle>
              <CardDescription>Sessions, devices, and resets</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">Manage sessions and account recovery.</div>
              <Button asChild variant="outline">
                <Link href="/security">View</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

