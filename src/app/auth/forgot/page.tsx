"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({ email: z.string().email() });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = form.handleSubmit(async (values) => {
    // Implementable via email provider + reset tokens table.
    toast.message("Reset flow placeholder", {
      description: `A reset link would be sent to ${values.email} once email integration is configured.`,
    });
  });

  return (
    <Card className="p-0">
      <CardHeader>
        <CardTitle className="text-2xl">Forgot password</CardTitle>
        <CardDescription>
          Production flow uses time-bound reset tokens, rate limits, and email verification.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input placeholder="you@domain.com" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-xs text-red-400">{form.formState.errors.email.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full neon-ring" disabled={form.formState.isSubmitting}>
            Send reset link
          </Button>
        </form>

        <div className="text-xs text-muted-foreground">
          Remembered?{" "}
          <Link href="/auth/login" className="text-foreground underline decoration-border hover:decoration-foreground">
            Back to login
          </Link>
          .
        </div>
      </CardContent>
    </Card>
  );
}

