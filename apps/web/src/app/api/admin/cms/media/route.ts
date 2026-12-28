import { cmsRoute } from "@/lib/cms/admin-api";
import { listMedia, updateMedia } from "@/lib/cms/media";
import { slugify } from "@/lib/cms/paths";
import { CmsError } from "@/lib/cms/validate";
import { saveUpload } from "@/lib/upload-image";

export async function GET() {
  return cmsRoute(listMedia, { publish: false });
}

export async function POST(req: Request) {
  return cmsRoute(
    async () => {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) throw new CmsError("Choose an image to upload.");
      const saved = await saveUpload(file);
      if (!saved.ok) throw new CmsError(saved.error);

      const id = /\/([^/.]+)\.\w+$/.exec(saved.url)![1];
      const size = (key: string) => {
        const n = Number(form.get(key));
        return Number.isInteger(n) && n > 0 && n < 20000 ? n : undefined;
      };
      return updateMedia(id, {
        inLibrary: true,
        fileName: slugify(file.name.replace(/\.[^.]+$/, "")).slice(0, 100) || "image",
        width: size("width"),
        height: size("height"),
      });
    },
    { publish: false },
  );
}
