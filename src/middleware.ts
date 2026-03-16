import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/business", "/admin"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const shouldProtect = PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!shouldProtect) return NextResponse.next();

  const hasAccess = Boolean(req.cookies.get("zitu_access")?.value);
  if (hasAccess) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/auth/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/business/:path*", "/admin/:path*"],
};

