import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "6MZkH8rE4nQXxY2dB5oLJpF9sCwA7VtU"
);

const publicPaths = ["/login", "/signup", "/api/auth/login", "/api/auth/signup"];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public paths and API routes (except protected ones)
    if (publicPaths.some((path) => pathname.startsWith(path))) {
        // If user is already authenticated and tries to access login/signup, redirect to dashboard
        const token = request.cookies.get("token")?.value;
        if (token && (pathname === "/login" || pathname === "/signup")) {
            try {
                await jwtVerify(token, JWT_SECRET);
                return NextResponse.redirect(new URL("/dashboard", request.url));
            } catch {
                // Token is invalid, let them access login/signup
            }
        }
        return NextResponse.next();
    }

    // For root path, redirect based on auth status
    if (pathname === "/") {
        const token = request.cookies.get("token")?.value;
        if (token) {
            try {
                await jwtVerify(token, JWT_SECRET);
                return NextResponse.redirect(new URL("/dashboard", request.url));
            } catch {
                return NextResponse.redirect(new URL("/login", request.url));
            }
        }
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Protect dashboard and other routes
    const token = request.cookies.get("token")?.value;

    if (!token) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
        await jwtVerify(token, JWT_SECRET);
        return NextResponse.next();
    } catch {
        return NextResponse.redirect(new URL("/login", request.url));
    }
}

export const config = {
    matcher: ["/", "/dashboard/:path*", "/login", "/signup"],
};
