import { getImageProps } from "next/image";
import type { CmsImage } from "@/lib/cms/types";

/** Serves the right size for each screen automatically; `mobile` optionally swaps in another picture on phones. */
export function ResponsiveImage({ image, mobile, alt }: { image: CmsImage; mobile: CmsImage | null; alt: string }) {
  const props = (img: CmsImage) =>
    getImageProps({
      src: img.url,
      alt,
      width: img.width || 1200,
      height: img.height || 800,
      sizes: "(max-width: 1024px) 100vw, 960px",
    }).props;
  const main = props(image);
  const small = mobile ? props(mobile) : null;
  return (
    <picture>
      {small && (
        <source media="(max-width: 767px)" srcSet={small.srcSet} sizes={small.sizes} width={small.width} height={small.height} />
      )}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...main} className="h-auto w-full rounded-2xl" />
    </picture>
  );
}
