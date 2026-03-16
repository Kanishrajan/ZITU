"use client";

import * as React from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

type Post = {
  id: string;
  kind: "update" | "offer" | "announcement" | "launch";
  title: string;
  body: string;
  created_at: string;
  author_user_id: string;
};

export default function FeedPage() {
  const [items, setItems] = React.useState<Post[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [kind, setKind] = React.useState<Post["kind"]>("update");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/public/posts", { cache: "no-store" });
    const data: unknown = await res.json().catch(() => null);
    const items = (data && typeof data === "object" && "items" in data ? (data as { items: Post[] }).items : []) ?? [];
    setItems(items);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    void load();
    const t = setInterval(load, 7000);
    return () => clearInterval(t);
  }, [load]);

  async function createPost() {
    const res = await fetch("/api/app/posts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, title, body }),
    });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err =
        data && typeof data === "object" && "error" in data
          ? String((data as { error: unknown }).error)
          : "Login required.";
      toast.error("Could not post", { description: err });
      return;
    }
    toast.success("Posted to ZITU feed");
    setTitle("");
    setBody("");
    await load();
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Live Feed</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Businesses post updates, offers, announcements, and launches. New posts appear for everyone instantly
            (polling now; realtime subscriptions can be enabled after DB setup).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_420px]">
          <div className="space-y-4">
            {loading ? (
              <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">Loading feed…</div>
            ) : items.length === 0 ? (
              <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
                No posts yet. Create the first update from the composer.
              </div>
            ) : (
              items.map((p) => (
                <Card key={p.id} className="p-0">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <CardTitle className="text-base">{p.title}</CardTitle>
                      <Badge variant={p.kind === "offer" ? "accent" : p.kind === "launch" ? "primary" : "default"}>
                        {p.kind}
                      </Badge>
                    </div>
                    <CardDescription>{new Date(p.created_at).toLocaleString()}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">{p.body}</CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-4">
            <Card className="p-0">
              <CardHeader>
                <CardTitle>Post to ZITU</CardTitle>
                <CardDescription>
                  Secure posting with server-side validation and role-based controls (business rules can be tightened).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {(["update", "offer", "announcement", "launch"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKind(k)}
                      className={
                        "rounded-full border px-3 py-1 text-xs transition-colors " +
                        (kind === k
                          ? "border-primary/50 bg-primary/15 text-primary neon-ring"
                          : "border-border/60 bg-secondary/20 text-muted-foreground hover:text-foreground")
                      }
                    >
                      {k}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
                  <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What’s new in your business today?" />
                </div>
                <Button className="w-full neon-ring" onClick={createPost} disabled={!title.trim() || !body.trim()}>
                  Publish
                </Button>
              </CardContent>
            </Card>

            <div className="glass rounded-2xl p-4 text-xs text-muted-foreground">
              <div className="font-semibold text-foreground">Transparency note</div>
              Posts are immutable in the demo feed to prevent manipulation; moderation tools are available in the admin panel
              (audit logged).
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

