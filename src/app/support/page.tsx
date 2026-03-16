import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SupportPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Support / Help Center</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Production-ready platforms win by supporting real users: FAQs, ticketing, complaint flows, and issue tracking.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>FAQ</CardTitle>
              <CardDescription>Fast answers for common actions</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Payments, refunds, verification, bidding rules, delivery tracking, and account security.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Tickets</CardTitle>
              <CardDescription>Secure case management</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Users submit issues; admins triage, audit-log actions, and resolve with clear timelines.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Reports</CardTitle>
              <CardDescription>Abuse & fraud reporting</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Anti-spam and anti-fraud signals flow into moderation tools for rapid response.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

