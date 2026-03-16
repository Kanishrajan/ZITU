import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/db/supabase";
import { hashPassword } from "@/server/auth/password";
import { randomId, sha256Base64Url } from "@/server/security/token";
import { signAccessToken, signRefreshToken } from "@/server/auth/jwt";
import { setAuthCookies } from "@/server/auth/cookies";

const customerSchema = z.object({
  role: z.literal("customer"),
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  mobile: z.string().min(7).max(20),
  location: z.string().min(2).max(160),
  password: z.string().min(8).max(128),
});

const businessSchema = z.object({
  role: z.enum(["business", "delivery"]),
  ownerName: z.string().min(2).max(120),
  businessName: z.string().min(2).max(140),
  businessType: z.string().min(2).max(80),
  category: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  address: z.string().min(2).max(220),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  gstOrTaxId: z.string().max(60).optional().or(z.literal("")),
  registrationNo: z.string().max(80).optional().or(z.literal("")),
  yearsInBusiness: z.number().int().min(0).max(100).optional(),
  description: z.string().max(900).optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  password: z.string().min(8).max(128),
});

const schema = z.union([customerSchema, businessSchema]);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const sb = createSupabaseServiceClient();
  const userId = randomId("usr");
  const sessionId = randomId("ses");

  const passwordHash = await hashPassword(parsed.data.password);

  const email = parsed.data.email.toLowerCase();
  const role = parsed.data.role;

  const { error: userErr } = await sb.from("users").insert({
    id: userId,
    role,
    email,
    password_hash: passwordHash,
    email_verified: false,
    created_at: new Date().toISOString(),
  });
  if (userErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: userErr.message }, { status: 500 });
  }

  if (role === "customer") {
    const { error } = await sb.from("customer_profiles").insert({
      user_id: userId,
      full_name: parsed.data.fullName,
      mobile: parsed.data.mobile,
      location: parsed.data.location,
    });
    if (error) {
      return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });
    }
  } else {
    const { error } = await sb.from("business_profiles").insert({
      user_id: userId,
      owner_name: parsed.data.ownerName,
      business_name: parsed.data.businessName,
      business_type: parsed.data.businessType,
      category: parsed.data.category,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
      gst_or_tax_id: parsed.data.gstOrTaxId || null,
      registration_no: parsed.data.registrationNo || null,
      years_in_business: parsed.data.yearsInBusiness ?? null,
      description: parsed.data.description || null,
      website: parsed.data.website || null,
      verification_status: "pending",
    });
    if (error) {
      return NextResponse.json({ error: "DB_ERROR", detail: error.message }, { status: 500 });
    }
  }

  const refreshToken = await signRefreshToken({ sub: userId, sid: sessionId });
  const refreshHash = sha256Base64Url(refreshToken);

  const { error: sesErr } = await sb.from("auth_sessions").insert({
    id: sessionId,
    user_id: userId,
    refresh_token_hash: refreshHash,
    created_at: new Date().toISOString(),
    revoked_at: null,
  });
  if (sesErr) {
    return NextResponse.json({ error: "DB_ERROR", detail: sesErr.message }, { status: 500 });
  }

  const accessToken = await signAccessToken({ sub: userId, role, sid: sessionId });
  await setAuthCookies({ accessToken, refreshToken });

  return NextResponse.json({ ok: true, userId, role });
}

