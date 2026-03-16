import { SiteHeader } from "@/components/shell/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function SecurityPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">Defense-in-depth</Badge>
            <Badge variant="primary">Audit-ready</Badge>
            <Badge variant="accent">RLS-enabled</Badge>
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Privacy & Security</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ZITU is designed to be “security-dominant” for real-world launch: strong auth, strict database access,
            validated inputs, and observable admin actions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Authentication</CardTitle>
              <CardDescription>Open-source friendly, release-ready</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Argon2 password hashing, JWT access tokens, refresh-token rotation, account lockout after repeated failures,
              and server-controlled sessions.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>API protection</CardTitle>
              <CardDescription>Prevent common attack classes</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Strong validation (Zod), strict role-based authorization, anti-spam throttles, and secure cookie sessions.
              Ready to add rate limiting + CSRF for sensitive routes.
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader>
              <CardTitle>Database & storage</CardTitle>
              <CardDescription>RLS-first and upload-safe</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Supabase PostgreSQL with Row Level Security enabled everywhere. Storage uploads are designed to use signed URLs
              with MIME/size checks and scanning hooks.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

