import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Admin Panel</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor users, reports, moderation, fraud signals, auction activity, and platform security.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="primary">Audit logs</Badge>
            <Badge variant="accent">Fraud signals</Badge>
            <Badge variant="success">RLS enforced</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Verification</CardTitle>
              <CardDescription>Approve / reject business documents</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Every action is audit-logged, including who approved, what was changed, and why.
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader>
              <CardTitle>Auction monitoring</CardTitle>
              <CardDescription>Suspicious bid patterns</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Detect bid cycling, last-second manipulation, repeated rapid bids, and owner-linked accounts.
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader>
              <CardTitle>Payments & chargebacks</CardTitle>
              <CardDescription>Webhook-verified status</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Track Stripe/Razorpay payment status, refunds, cancellations, and transaction anomalies.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

