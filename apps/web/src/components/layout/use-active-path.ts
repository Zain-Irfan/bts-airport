"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const subscribe = () => () => {};

/**
 * The current address, or "" until hydrated. Pages whose slug was changed are prerendered under another path,
 * so using usePathname() directly in the markup would cause a hydration mismatch.
 */
export function useActivePath(): string {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return hydrated ? pathname : "";
}

export const isActivePath = (current: string, url: string) =>
  current === url || (url !== "/" && url.startsWith("/") && !url.includes("#") && current.startsWith(`${url}/`));
