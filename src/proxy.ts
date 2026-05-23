import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

// Basic in-memory rate limiter for demo purposes
// In a real production environment, use Redis (e.g., @upstash/ratelimit)
const rateLimit = new Map<string, { count: number; time: number }>();

export async function proxy(request: NextRequest) {
  // 1. Rate Limiting (Basic)
  const ip = request.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 100; // 100 requests per minute

  const requestData = rateLimit.get(ip);
  if (requestData && now - requestData.time < windowMs) {
    if (requestData.count > maxRequests) {
      return new NextResponse("Too Many Requests", { status: 429 });
    }
    requestData.count++;
  } else {
    rateLimit.set(ip, { count: 1, time: now });
  }

  // 2. Authentication Protection
  const path = request.nextUrl.pathname;
  const isProtectedPath = path.startsWith("/dashboard") || path.startsWith("/checkout");

  if (isProtectedPath) {
    const token = request.cookies.get("token")?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Role-based access control (Admin dashboard)
    if (path.startsWith("/dashboard/admin") && payload.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/public).*)",
  ],
};
