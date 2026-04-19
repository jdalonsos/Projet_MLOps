// middleware.ts — Protection centralisée des routes authentifiées
// Une seule ligne de défense pour toutes les pages du dashboard

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { createServerClient, type CookieOptions } from "@supabase/ssr";

const ROUTES_PROTEGEES = [
  "/dashboard",
  "/trajets",
  "/reservations",
  "/expeditions",
  "/messagerie",
  "/profil",
  "/avis",
];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Rafraîchit la session si expirée — ne pas supprimer cet appel
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const estRouteProtegee = ROUTES_PROTEGEES.some((route) => pathname.startsWith(route));

  if (!user && estRouteProtegee) {
    const loginUrl = new URL("/login", request.url);
    // Préserver le query string pour ramener l'utilisateur exactement où il voulait aller
    loginUrl.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // Redirige un utilisateur déjà connecté qui tente d'accéder à /login ou /inscription
  if (user && (pathname === "/login" || pathname === "/inscription")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Appliqué à toutes les routes sauf :
     * - _next/static  (fichiers statiques)
     * - _next/image   (optimisation images)
     * - favicon.ico, robots.txt, sitemap.xml
     * - fichiers avec extension (images, fonts…)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
