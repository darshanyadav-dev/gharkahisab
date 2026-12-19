import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSafeRedirectPath } from "@/lib/utils/redirect";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/received",
  "/expenses",
  "/confirmations",
  "/transactions",
  "/reports",
  "/family",
  "/settings",
  "/onboarding",
];

const AUTH_PAGES = ["/login", "/signup"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Refreshes the Supabase session cookie via getClaims() and performs
 * route-level redirects for protected and public auth routes.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const config = getSupabasePublicConfig();
  const { pathname, search } = request.nextUrl;

  if (!config) {
    if (matchesPrefix(pathname, PROTECTED_PREFIXES)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("setup", "missing");
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims?.sub);

  if (!isAuthenticated && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    const intendedPath = getSafeRedirectPath(
      `${pathname}${search}`,
      "/dashboard"
    );
    loginUrl.searchParams.set("next", intendedPath);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthenticated && matchesPrefix(pathname, AUTH_PAGES)) {
    const nextParam = request.nextUrl.searchParams.get("next");
    const targetPath = getSafeRedirectPath(nextParam, "/dashboard");
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = targetPath;
    targetUrl.search = "";
    return NextResponse.redirect(targetUrl);
  }

  return supabaseResponse;
}
