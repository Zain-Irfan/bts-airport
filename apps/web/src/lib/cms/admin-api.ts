// Shared wrapper for the website-management API routes.
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { authStaff } from "@/lib/auth";
import { invalidateRouteTable } from "@/lib/cms/routes";
import { CmsError } from "@/lib/cms/validate";
import { refreshPublicPages } from "@/lib/site-cache";

/** Staff check + error handling. With `publish`, public pages and routes are refreshed after a success. */
export async function cmsRoute(fn: () => Promise<unknown>, { publish = true } = {}) {
  if (!(await authStaff())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await fn();
    if (publish) {
      invalidateRouteTable();
      refreshPublicPages();
    }
    return NextResponse.json(result ?? { ok: true });
  } catch (error) {
    if (error instanceof CmsError) return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json({ error: "That address is already used." }, { status: 409 });
      }
      if (error.code === "P2025") {
        return NextResponse.json({ error: "It no longer exists. Reload the page." }, { status: 404 });
      }
    }
    console.error("[cms]", error);
    return NextResponse.json({ error: "Something went wrong. Nothing was saved." }, { status: 500 });
  }
}
