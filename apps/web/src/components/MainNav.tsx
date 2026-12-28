"use client";

import { ChevronDown } from "lucide-react";
import { MenuAnchor } from "@/components/layout/MenuAnchor";
import { isActivePath, useActivePath } from "@/components/layout/use-active-path";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";
import { cn } from "@/lib/utils";

const ROUTE_START_EVENT = "ukride-route-start";

/** Desktop header menu — managed in Admin → Menus. */
export function MainNav() {
  const { header } = useSiteSettings();
  const current = useActivePath();

  const linkClass = (active: boolean) =>
    cn(
      "relative inline-flex items-center gap-2 transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300",
      active ? "text-foreground after:scale-x-100" : "text-body hover:text-foreground hover:after:scale-x-100",
    );

  const startRouteLoading = (newTab: boolean) => () => {
    if (!newTab) window.dispatchEvent(new Event(ROUTE_START_EVENT));
  };

  return (
    <nav className="flex items-center gap-5 text-sm font-medium lg:gap-6 xl:gap-7" aria-label="Main">
      {header.items.map((item) => {
        const active = isActivePath(current, item.url) || item.children.some((c) => isActivePath(current, c.url));
        if (!item.children.length) {
          return (
            <MenuAnchor key={item.id} item={item} onClick={startRouteLoading(item.newTab)} className={linkClass(active)}>
              {item.label}
            </MenuAnchor>
          );
        }
        const label = (
          <>
            {item.label}
            <ChevronDown className="h-4 w-4 opacity-80 transition-transform duration-300 group-hover:rotate-180" />
          </>
        );
        return (
          <div key={item.id} className="group relative">
            {item.url ? (
              <MenuAnchor item={item} onClick={startRouteLoading(item.newTab)} className={linkClass(active)}>
                {label}
              </MenuAnchor>
            ) : (
              <button type="button" className={cn("cursor-pointer", linkClass(active))}>{label}</button>
            )}
            {/* pt-3 bridges the gap so the menu stays open while the pointer moves down to it */}
            <div className="invisible absolute left-0 top-full z-50 -translate-y-1 pt-3 opacity-0 transition-all duration-300 ease-out group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="theme-light w-72 rounded-xl border border-border bg-popover p-2 shadow-lg">
                {item.children.map((child) => (
                  <MenuAnchor
                    key={child.id}
                    item={child}
                    onClick={startRouteLoading(child.newTab)}
                    className="block rounded-lg px-3 py-2.5 text-sm text-body transition-colors duration-200 hover:bg-muted hover:text-foreground"
                  >
                    {child.label}
                  </MenuAnchor>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
