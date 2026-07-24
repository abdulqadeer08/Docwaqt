import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookiesToSet = Parameters<NonNullable<CookieMethodsServer["setAll"]>>[0];

/**
 * Next.js middleware — runs on every request.
 *
 * Responsibilities:
 * 1. Refresh Supabase session cookies (keeps session alive)
 * 2. Protect /admin/* routes — redirect unauthenticated users to /login
 * 3. Protect /admin/* routes — redirect non-admin users to /unauthorized
 */
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { pathname } = request.nextUrl;

  // ── Optimize Session Check ──────────────────────────────────────────────────
  // For /admin routes, we MUST use getUser() for security (makes a network request).
  // For other routes (like /login), getSession() is much faster as it just decodes the cookie.
  let user = null;
  if (pathname.startsWith("/admin")) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } else {
    const { data } = await supabase.auth.getSession();
    user = data.session?.user ?? null;
  }

  // ── Protect /admin/* routes ───────────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!user) {
      // Not authenticated → redirect to login with return URL
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Check if user has an admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!roleData) {
      // Authenticated but not an admin → unauthorized
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/unauthorized";
      return NextResponse.redirect(redirectUrl);
    }

    const role = roleData.role;

    // Doctor Admin specific protections
    if (role === "doctor_admin") {
      const superAdminOnlyRoutes = [
        "/admin/doctors",
        "/admin/users",
      ];
      
      const isTryingToAccessSuperAdminRoute = superAdminOnlyRoutes.some(route => 
        pathname.startsWith(route) && pathname !== "/admin/doctors/new" // wait, doctors can't create new doctors either.
      );

      // Actually, doctor_admin should just not be able to access those base paths at all.
      if (superAdminOnlyRoutes.some(r => pathname.startsWith(r))) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/admin/dashboard";
        return NextResponse.redirect(redirectUrl);
      }
    }
  }

  // ── Redirect logged-in users away from /login ────────────────────────────
  // Skip redirect if user just logged out (query param safety net)
  const isPostLogout = request.nextUrl.searchParams.get("logged_out") === "true";
  if (pathname === "/login" && user && !isPostLogout) {
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (roleData) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/dashboard";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt
     * - public assets
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
