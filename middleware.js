import { NextResponse } from "next/server";

// Every page address on this site is lowercase. Phones often capitalize the first letter
// (like /Admin or /Experiences), which would show "page not found", so send those to the
// lowercase address instead.
export function middleware(request) {
  const { pathname } = request.nextUrl;
  if (/[A-Z]/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

// Only page addresses (not the site's files, pictures or server endpoints).
export const config = { matcher: ["/((?!_next|api|.*\\..*).*)"] };
