import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <div className="absolute inset-0 -z-10 zitu-grid opacity-[0.18]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_25%_5%,rgba(139,92,246,0.30),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(34,211,238,0.20),transparent_55%)]" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to ZITU
        </Link>
        <div className="text-xs text-muted-foreground">
          Security-first authentication • JWT + refresh tokens • Argon2 hashing
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-14">
        <div className="mx-auto max-w-xl">{children}</div>
      </main>
    </div>
  );
}

