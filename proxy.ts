import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get("session")?.value);

  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/auth") && !hasSession) {
    return NextResponse.redirect(new URL("/admin/auth", req.nextUrl));
  }

  if (pathname.startsWith("/admin/auth") && hasSession) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};