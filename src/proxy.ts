import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Vérification optimiste : sans cookie de session, redirection vers la connexion.
 * La vérification réelle (session valide, participation, rôle) est faite côté serveur
 * dans chaque page et chaque action.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/connexion", request.url));
}

export const config = {
  matcher: ["/((?!api/auth|connexion|_next/static|_next/image|icon.svg|favicon.ico).*)"],
};
