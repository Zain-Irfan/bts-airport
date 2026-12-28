import { prisma } from "@/lib/prisma";

/** Library images at an SEO-friendly address: /media/<id>/<file-name>.<ext>. The id finds the file. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id } = await params;
  const upload = await prisma.upload.findFirst({ where: { id, inLibrary: true, isPrivate: false } });
  if (!upload) return new Response("Not found", { status: 404 });
  return new Response(upload.data, {
    headers: {
      "Content-Type": upload.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
