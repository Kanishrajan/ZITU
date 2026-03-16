import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Mission</Badge>
            <Badge variant="accent">Vision</Badge>
            <Badge variant="success">Impact</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">About ZITU</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            ZITU (Zero Investment Transparent Users) is built to digitize regional trade—helping local
            businesses, wholesalers, service providers, enterprises, and customers discover each
            other, communicate, and transact with transparency and security.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Problem</CardTitle>
              <CardDescription>Regional discovery & trust are fragmented.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Local businesses often rely on scattered WhatsApp groups, offline referrals, and
              limited digital visibility—making pricing, authenticity, and delivery unreliable.
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader>
              <CardTitle>Solution</CardTitle>
              <CardDescription>One secure ecosystem for social + commerce.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              ZITU merges a dynamic feed, verified business profiles, marketplace listings, chat,
              auctions, payments, and delivery tracking—so trade becomes real-time and measurable.
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader>
              <CardTitle>Impact</CardTitle>
              <CardDescription>Digital empowerment for local economies.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Higher visibility, faster lead generation, transparent bidding, secure transactions,
              and data-backed growth—built to scale from a district to an entire region.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

