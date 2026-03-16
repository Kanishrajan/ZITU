"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type Resolver, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Role = "customer" | "business" | "delivery";

const customerSchema = z
  .object({
    role: z.literal("customer"),
    fullName: z.string().min(2),
    email: z.string().email(),
    mobile: z.string().min(7),
    location: z.string().min(2),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

const businessSchema = z
  .object({
    role: z.enum(["business", "delivery"]),
    ownerName: z.string().min(2),
    businessName: z.string().min(2),
    businessType: z.string().min(2),
    category: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(7),
    address: z.string().min(2),
    city: z.string().min(2),
    state: z.string().min(2),
    country: z.string().min(2),
    gstOrTaxId: z.string().optional(),
    registrationNo: z.string().optional(),
    yearsInBusiness: z.preprocess(
      (v) => (v === "" || v == null ? undefined : Number(v)),
      z.number().int().min(0).max(100).optional(),
    ),
    description: z.string().optional(),
    website: z.string().optional(),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

type CustomerValues = z.infer<typeof customerSchema>;
type BusinessValues = z.infer<typeof businessSchema>;

function StepPill({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={
          "inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs " +
          (active
            ? "border-primary/50 bg-primary/15 text-primary neon-ring"
            : "border-border/60 bg-secondary/20 text-muted-foreground")
        }
      >
        {active ? "●" : "○"}
      </span>
      <span className={"text-xs " + (active ? "text-foreground" : "text-muted-foreground")}>{label}</span>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = React.useState<Role>("customer");
  const [step, setStep] = React.useState<1 | 2>(1);

  const customerForm = useForm<CustomerValues>({
    resolver: zodResolver(customerSchema) as unknown as Resolver<CustomerValues>,
    defaultValues: {
      role: "customer",
      fullName: "",
      email: "",
      mobile: "",
      location: "",
      password: "",
      confirmPassword: "",
    },
  });

  const businessForm = useForm<BusinessValues>({
    resolver: zodResolver(businessSchema) as unknown as Resolver<BusinessValues>,
    defaultValues: {
      role: "business",
      ownerName: "",
      businessName: "",
      businessType: "",
      category: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      country: "",
      gstOrTaxId: "",
      registrationNo: "",
      yearsInBusiness: undefined,
      description: "",
      website: "",
      password: "",
      confirmPassword: "",
    },
  });

  React.useEffect(() => {
    if (role === "customer") customerForm.setValue("role", "customer");
    if (role === "business") businessForm.setValue("role", "business");
    if (role === "delivery") businessForm.setValue("role", "delivery");
  }, [role, customerForm, businessForm]);

  async function submit(payload: Record<string, unknown>) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err =
        data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : "Signup failed";
      toast.error("Signup failed", { description: err });
      return;
    }
    toast.success("Account created", {
      description: role === "customer" ? "Welcome to ZITU. Your feed is ready." : "Business profile created. Verification may require admin approval.",
    });
    router.push("/feed");
    router.refresh();
  }

  const submitCustomer = customerForm.handleSubmit(async (v) => {
    const { confirmPassword: _c, ...payload } = v;
    void _c;
    await submit(payload);
  });

  const submitBusiness = businessForm.handleSubmit(async (v) => {
    const { confirmPassword: _c, ...payload } = v;
    void _c;
    await submit(payload);
  });

  return (
    <Card className="p-0">
      <CardHeader>
        <CardTitle className="text-2xl">Create your ZITU account</CardTitle>
        <CardDescription>
          Signup adapts by role—customers join fast, businesses provide verification-ready details.
        </CardDescription>

        <div className="mt-3 flex items-center justify-between">
          <StepPill active={step === 1} label="Choose role" />
          <div className="mx-3 h-px flex-1 bg-border/60" />
          <StepPill active={step === 2} label="Secure details" />
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {step === 1 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { r: "customer" as const, title: "Customer", desc: "Discover, chat, order, pay, track.", badge: "B2C" },
              { r: "business" as const, title: "Business / Seller", desc: "Listings, auctions, orders, analytics.", badge: "B2B/B2C" },
              { r: "delivery" as const, title: "Delivery partner", desc: "Track jobs, proof-of-delivery, payouts.", badge: "Logistics" },
            ].map((x) => (
              <button
                key={x.r}
                type="button"
                onClick={() => setRole(x.r)}
                className={"glass rounded-2xl p-4 text-left transition-all hover:brightness-110 " + (role === x.r ? "neon-ring" : "")}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold">{x.title}</div>
                  <Badge variant="accent">{x.badge}</Badge>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">{x.desc}</div>
              </button>
            ))}
            <div className="flex items-center justify-end sm:col-span-3">
              <Button type="button" className="neon-ring" onClick={() => setStep(2)}>
                Continue
              </Button>
            </div>
          </div>
        ) : role === "customer" ? (
          <form onSubmit={submitCustomer} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Full name</Label>
                <Input {...customerForm.register("fullName")} placeholder="Your name" />
              </div>
              <div className="space-y-2">
                <Label>Mobile number</Label>
                <Input {...customerForm.register("mobile")} placeholder="+91…" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input {...customerForm.register("email")} placeholder="you@domain.com" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input {...customerForm.register("location")} placeholder="City / Region" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" {...customerForm.register("password")} />
              </div>
              <div className="space-y-2">
                <Label>Confirm password</Label>
                <Input type="password" {...customerForm.register("confirmPassword")} />
                {customerForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-red-400">{String(customerForm.formState.errors.confirmPassword.message)}</p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button disabled={customerForm.formState.isSubmitting} type="submit" className="neon-ring">
                {customerForm.formState.isSubmitting ? "Creating..." : "Create account"}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={submitBusiness} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Owner name</Label>
                <Input {...businessForm.register("ownerName")} placeholder="Owner / Representative" />
              </div>
              <div className="space-y-2">
                <Label>Business name</Label>
                <Input {...businessForm.register("businessName")} placeholder="Company / Shop" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Business type</Label>
                <Input {...businessForm.register("businessType")} placeholder="Retail / Services / Wholesale…" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input {...businessForm.register("category")} placeholder="Electronics, Construction, Logistics…" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Registered email</Label>
                <Input {...businessForm.register("email")} placeholder="biz@domain.com" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input {...businessForm.register("phone")} placeholder="+91…" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Business address</Label>
              <Input {...businessForm.register("address")} placeholder="Street, area, landmark" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>City</Label>
                <Input {...businessForm.register("city")} />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input {...businessForm.register("state")} />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input {...businessForm.register("country")} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>GST / Tax ID (optional)</Label>
                <Input {...businessForm.register("gstOrTaxId")} />
              </div>
              <div className="space-y-2">
                <Label>Registration No (optional)</Label>
                <Input {...businessForm.register("registrationNo")} />
              </div>
              <div className="space-y-2">
                <Label>Years in business</Label>
                <Input type="number" {...businessForm.register("yearsInBusiness")} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Website / social link (optional)</Label>
                <Input {...businessForm.register("website")} placeholder="https://…" />
              </div>
              <div className="space-y-2">
                <Label>Verification documents</Label>
                <Input disabled placeholder="Enabled after setup (secure signed upload)" />
                <p className="text-[11px] text-muted-foreground">
                  ZITU uses secure uploads with content-type checks and size limits.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Business description</Label>
              <Textarea {...businessForm.register("description")} placeholder="What do you sell/offer? What makes you trusted?" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" {...businessForm.register("password")} />
              </div>
              <div className="space-y-2">
                <Label>Confirm password</Label>
                <Input type="password" {...businessForm.register("confirmPassword")} />
                {businessForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-red-400">{String(businessForm.formState.errors.confirmPassword.message)}</p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button disabled={businessForm.formState.isSubmitting} type="submit" className="neon-ring">
                {businessForm.formState.isSubmitting ? "Creating..." : "Create account"}
              </Button>
            </div>
          </form>
        )}

        <div className="text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-foreground underline decoration-border hover:decoration-foreground">
            Login
          </Link>
          .
        </div>
      </CardContent>
    </Card>
  );
}

