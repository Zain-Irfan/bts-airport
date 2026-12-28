import Link from "next/link";
import type { ComponentProps } from "react";
import type { MenuLink } from "@/lib/cms/types";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { item: Pick<MenuLink, "url" | "newTab"> };

/** A link from the admin-managed menus. */
export function MenuAnchor({ item, ...props }: Props) {
  return <Link href={item.url} {...(item.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props} />;
}
