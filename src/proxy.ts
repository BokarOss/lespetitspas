import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getRole, homeFor } from "@/lib/auth";

// Proxy (ex-middleware) : rafraîchit la session Supabase à chaque requête
// et fait les redirections rapides. La vraie protection reste dans les pages
// (requireRole) et dans la base (RLS).
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/login";

  // Routes ouvertes sans session : le lien d'invitation (/auth/confirm) et le
  // webhook Supabase (/api/invitations, protégé par son propre secret).
  if (pathname === "/auth/confirm" || pathname.startsWith("/api/")) return response;

  const redirectTo = (path: string) => {
    const target = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    return target;
  };

  // Pas de session : tout renvoie vers /login.
  if (!user) return isLogin ? response : redirectTo("/login");

  // Déjà connecté sur / ou /login : direction l'espace correspondant au rôle.
  if (pathname === "/" || isLogin) {
    return redirectTo(homeFor(await getRole(supabase, user.id)));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
