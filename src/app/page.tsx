import Link from "next/link";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { HeroOrb } from "@/components/three/HeroOrb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="relative">
        <div className="absolute inset-0 -z-10 zitu-grid opacity-[0.22]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(139,92,246,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(34,211,238,0.18),transparent_50%),radial-gradient(circle_at_50%_80%,rgba(99,102,241,0.16),transparent_55%)]" />

        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-14 md:grid-cols-2 md:py-18">
          <div className="flex flex-col justify-center">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="primary">Real-time marketplace + social feed</Badge>
              <Badge variant="accent">B2B/B2C • Regional-first</Badge>
              <Badge variant="success">Security-dominant</Badge>
            </div>

            <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              ZITU connects <span className="text-primary">local business</span>{" "}
              and <span className="text-accent">customers</span> in one trusted,
              transparent ecosystem.
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground">
              Zero Investment Transparent Users is a next-gen regional platform
              where businesses post products, services, offers, and auctions—and
              users instantly discover, chat, order, pay, and track deliveries
              in one secure experience.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="neon-ring">
                <Link href="/explore">Explore marketplace</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/about">Why ZITU matters</Link>
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { k: "Instant", v: "Feed updates" },
                { k: "Verified", v: "Business trust" },
                { k: "Secure", v: "JWT + RLS + audit" },
              ].map((item) => (
                <div key={item.k} className="glass rounded-2xl p-4">
                  <div className="text-sm font-semibold">{item.k}</div>
                  <div className="text-xs text-muted-foreground">{item.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <HeroOrb />
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-14">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="p-0">
              <CardHeader>
                <CardTitle>Discover & trade locally</CardTitle>
                <CardDescription>
                  Search products/services, verify businesses, negotiate, and
                  place orders with clear terms.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Marketplace + dynamic business profiles + trust signals.
              </CardContent>
            </Card>
            <Card className="p-0">
              <CardHeader>
                <CardTitle>Real-time auctions</CardTitle>
                <CardDescription>
                  Transparent bidding with anti-fraud validation, reserve price,
                  increments, and winner logic.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Live bid history, countdown, outbid alerts, and admin monitoring.
              </CardContent>
            </Card>
            <Card className="p-0">
              <CardHeader>
                <CardTitle>Security dominance</CardTitle>
                <CardDescription>
                  Argon2 password hashing, access/refresh tokens, rate limiting,
                  validation, and audit logs.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Defense-in-depth: RBAC, secure headers, upload validation, and
                suspicious-activity signals.
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
