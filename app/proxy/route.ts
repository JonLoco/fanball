import { NextRequest, NextResponse } from "next/server";

export function GET(req: NextRequest) {
  const accessToken = req.cookies.get("sb-access-token")?.value;

  if (req.nextUrl.pathname === "/" && accessToken) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}
