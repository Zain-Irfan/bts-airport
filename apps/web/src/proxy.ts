import { NextResponse, type NextRequest } from "next/server";
import { getRouteTable } from "@/lib/cms/routes";

/** Applies the admin's page addresses, drafts and redirects. See src/lib/cms/routes.ts. */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/(.)\/+$/, "$1");

  // Internal route: only reachable through a rewrite.
  if (path === "/cms" || path.startsWith("/cms/")) return notFound(request);

  const { rewrites, redirects, gone } = await getRouteTable();

  const target = rewrites.get(path);
  if (target) return rewrite(request, target);

  const redirect = redirects.get(path.toLowerCase());
  if (redirect) return sendTo(request, redirect.to, redirect.status);

  if (gone.has(path)) return notFound(request);

  // The old site's blog: send its links home until a page or redirect is created for them.
  if (path === "/blog" || path.startsWith("/blog/")) return sendTo(request, "/", 301);

  return NextResponse.next();
}

function rewrite(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.rewrite(url);
}

const notFound = (request: NextRequest) => rewrite(request, "/cms/not-found");

function sendTo(request: NextRequest, to: string, status: number) {
  const url = new URL(to, request.nextUrl);
  if (!url.search) url.search = request.nextUrl.search;
  const response = NextResponse.redirect(url, status);
  // Browsers keep 301s for ever otherwise, which causes loops if a page is later moved back.
  response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  return response;
}

export const config = {
  matcher: [
    // Everything except the app's own routes and static files. Old .html/.php addresses can be redirected.
    "/((?!_next/|api/|admin(?:/|$)|preview/|media/|images/|assets/|uploads/|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|txt|xml|woff2?|pdf|mp4|webmanifest)$).*)",
  ],
};
