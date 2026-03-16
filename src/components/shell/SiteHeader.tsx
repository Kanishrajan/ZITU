"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/about", label: "About" },
  { href: "/explore", label: "Explore" },
  { href: "/feed", label: "Feed" },
  { href: "/auctions", label: "Bidding" },
  { href: "/support", label: "Support" },
  { href: "/security", label: "Security" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="group inline-flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary neon-ring">
            Z
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide">ZITU</div>
            <div className="text-[11px] text-muted-foreground">
              Zero Investment Transparent Users
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground hover:bg-secondary/40",
                  active && "text-foreground bg-secondary/40",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="hidden sm:inline-flex">
            <Link href="/auth/login">Login</Link>
          </Button>
          <Button asChild className="neon-ring">
            <Link href="/auth/signup">Create account</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

