import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { logger } from "@/lib/logger";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const startTime = Date.now();

  // Only guard admin routes - public routes like /templates should be accessible without login
  const protectedPaths = ["/admin", "/upload", "/api/upload", "/api/admin"];
  const isProtected = protectedPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

  // Build base response to add headers no matter what
  const res = NextResponse.next();

  // Enhanced security headers
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-site");
  res.headers.set("Cross-Origin-Embedder-Policy", "require-corp");
  
  // Additional security headers
  res.headers.set("X-XSS-Protection", "1; mode=block");
  res.headers.set("X-Download-Options", "noopen");
  res.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  
  // Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://res.cloudinary.com https://www.google-analytics.com",
    "media-src 'self' https://res.cloudinary.com",
    "connect-src 'self' https://www.google-analytics.com https://api.cloudinary.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join("; ");
  
  res.headers.set("Content-Security-Policy", csp);

  if (!isProtected) {
    return res;
  }

  try {
    // Read JWT from NextAuth
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token) {
      logger.warn("Unauthorized access attempt to protected route", { 
        pathname,
        userAgent: req.headers.get("user-agent"),
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip")
      });
      
      // If API route, return 401 JSON
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      // For pages, redirect to home or sign-in page
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }

    // Check admin flag set in jwt callback
    const isAdmin = (token as { isAdmin?: boolean }).isAdmin === true;
    if (!isAdmin) {
      logger.warn("Non-admin user attempted to access admin route", { 
        pathname,
        userId: token.email,
        userAgent: req.headers.get("user-agent"),
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip")
      });
      
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    // Log successful admin access
    logger.info("Admin access granted", { 
      pathname,
      userId: token.email,
      processingTime: Date.now() - startTime
    });

    return res;
  } catch (error) {
    logger.error("Middleware error", { 
      error: error instanceof Error ? error.message : "Unknown error",
      pathname 
    });
    
    // Return error response for API routes, redirect for pages
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
    
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ["/admin", "/upload", "/api/upload", "/api/admin"],
};


