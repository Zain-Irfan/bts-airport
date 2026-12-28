import { prisma } from "@/lib/prisma";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type MediaItem = {
  id: string;
  url: string;
  fileName: string;
  altText: string;
  caption: string;
  width: number | null;
  height: number | null;
};

const select = {
  id: true, contentType: true, fileName: true, altText: true, caption: true, width: true, height: true,
} as const;

type Row = {
  id: string; contentType: string; fileName: string | null; altText: string | null; caption: string | null;
  width: number | null; height: number | null;
};

export function toMediaItem(row: Row): MediaItem {
  const fileName = row.fileName || "image";
  return {
    id: row.id,
    url: `/media/${row.id}/${fileName}.${EXT[row.contentType] ?? "jpg"}`,
    fileName,
    altText: row.altText ?? "",
    caption: row.caption ?? "",
    width: row.width,
    height: row.height,
  };
}

export async function listMedia(): Promise<MediaItem[]> {
  const rows = await prisma.upload.findMany({
    where: { inLibrary: true, isPrivate: false },
    select, // never the image data itself
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toMediaItem);
}

export async function updateMedia(id: string, data: Partial<Pick<Row, "fileName" | "altText" | "caption">> & {
  inLibrary?: boolean; width?: number; height?: number;
}): Promise<MediaItem> {
  return toMediaItem(await prisma.upload.update({ where: { id }, data, select }));
}
