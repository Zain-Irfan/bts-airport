"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CustomerAuthNav } from "@/components/layout/CustomerAuthNav";
import { MenuAnchor } from "@/components/layout/MenuAnchor";
import { isActivePath, useActivePath } from "@/components/layout/use-active-path";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

const ROUTE_START_EVENT = "ukride-route-start";

function startRouteLoading() {
  window.dispatchEvent(new Event(ROUTE_START_EVENT));
}

export function SiteMobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openItem, setOpenItem] = useState<string | null>(null);
  const { header } = useSiteSettings();
  const current = useActivePath();

  useEffect(() => {
    setOpen(false);
    setOpenItem(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const linkClass = (href: string) =>
    cn(
      "block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
      isActivePath(current, href)
        ? "bg-gold/15 text-foreground"
        : "text-body hover:bg-gold/10 hover:text-foreground",
    );

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-input-bg text-foreground transition hover:bg-gold/15"
        aria-expanded={open}
        aria-controls="site-mobile-nav-panel"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[60] cursor-pointer bg-navy-deep/60 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav
            id="site-mobile-nav-panel"
            className="theme-light fixed inset-y-0 right-0 z-[70] flex w-[min(100vw-3rem,20rem)] flex-col overflow-y-auto border-l border-border bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <span className="text-sm font-bold text-foreground">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-1 p-3">
              {header.items.map((item) =>
                item.children.length ? (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenItem((v) => (v === item.id ? null : item.id))}
                      aria-expanded={openItem === item.id}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-body hover:bg-gold/10 hover:text-foreground"
                    >
                      {item.label}
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform", openItem === item.id && "rotate-180")}
                      />
                    </button>
                    {openItem === item.id && (
                      <div className="mb-1 mt-1 space-y-0.5 border-l border-border pl-3">
                        {[...(item.url ? [{ ...item, label: `All ${item.label.toLowerCase()}` }] : []), ...item.children].map(
                          (link) => (
                            <MenuAnchor
                              key={link.id}
                              item={link}
                              onClick={link.newTab ? undefined : startRouteLoading}
                              className={linkClass(link.url)}
                            >
                              {link.label}
                            </MenuAnchor>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <MenuAnchor
                    key={item.id}
                    item={item}
                    onClick={item.newTab ? undefined : startRouteLoading}
                    className={linkClass(item.url)}
                  >
                    {item.label}
                  </MenuAnchor>
                ),
              )}

              <div className="mt-4 space-y-2 border-t border-border pt-4">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Account
                </p>
                <CustomerAuthNav
                  className="flex flex-col gap-2 md:hidden"
                  linkClassName="block rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-body hover:bg-gold/10 hover:text-foreground"
                  onNavigate={startRouteLoading}
                />
              </div>

              {header.button.label && (
                <MenuAnchor
                  item={header.button}
                  onClick={() => setOpen(false)}
                  className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-gold text-sm font-bold text-gold-foreground transition-colors hover:bg-gold-hover"
                >
                  {header.button.label}
                </MenuAnchor>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
