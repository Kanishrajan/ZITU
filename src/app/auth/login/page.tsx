"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err =
        data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : null;
      const lockedUntil =
        data && typeof data === "object" && "lockedUntil" in data ? String((data as { lockedUntil: unknown }).lockedUntil) : null;

      if (err === "ACCOUNT_LOCKED") {
        toast.error("Account temporarily locked", {
          description: `Too many failed attempts. Try again after ${lockedUntil ?? "later"}.`,
        });
        return;
      }
      toast.error("Login failed", { description: "Check your email and password." });
      return;
    }
    toast.success("Welcome back to ZITU");
    router.push("/feed");
    router.refresh();
  });

  return (
    <Card className="p-0">
      <CardHeader>
        <CardTitle className="text-2xl">Login</CardTitle>
        <CardDescription>
          Secure access with device-aware sessions, refresh tokens, and role-based permissions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" placeholder="you@domain.com" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-xs text-red-400">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" {...form.register("password")} />
            {form.formState.errors.password && (
              <p className="text-xs text-red-400">{form.formState.errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <Link href="/auth/forgot" className="text-xs text-muted-foreground hover:text-foreground">
              Forgot password?
            </Link>
            <Button disabled={form.formState.isSubmitting} type="submit" className="neon-ring">
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </div>
        </form>

        <div className="text-xs text-muted-foreground">
          New to ZITU?{" "}
          <Link href="/auth/signup" className="text-foreground underline decoration-border hover:decoration-foreground">
            Create an account
          </Link>
          .
        </div>
      </CardContent>
    </Card>
  );
}

