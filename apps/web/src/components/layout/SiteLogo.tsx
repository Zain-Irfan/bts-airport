"use client";

import Image from "next/image";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

/** Logo picture + business name; the name's last word goes on its own line, as in the brand mark. */
export function SiteLogo({ imageClassName, nameClassName, textClassName, priority }: {
  imageClassName: string;
  nameClassName: string;
  textClassName?: string;
  priority?: boolean;
}) {
  const { businessName, logoUrl } = useSiteSettings();
  const words = businessName.split(" ");
  const [first, second] = words.length > 2 ? [words.slice(0, -1).join(" "), words.at(-1)] : [businessName, null];
  return (
    <>
      <Image
        src={logoUrl}
        alt={`${businessName} logo`}
        width={200}
        height={200}
        priority={priority}
        className={`object-contain ${imageClassName}`}
      />
      <span className={`leading-tight ${textClassName ?? ""}`}>
        <span className={`block font-bold tracking-tight text-foreground ${nameClassName}`}>{first}</span>
        {second && (
          <span className="block text-[11px] font-semibold uppercase tracking-[0.32em] text-gold-ink">{second}</span>
        )}
      </span>
    </>
  );
}
