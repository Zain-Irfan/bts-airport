"use client";

import Link from "next/link";
import { MainNav } from "@/components/MainNav";
import { CustomerAuthNav } from "@/components/layout/CustomerAuthNav";
import { MenuAnchor } from "@/components/layout/MenuAnchor";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { SiteMobileNav } from "@/components/layout/SiteMobileNav";
import { SiteUtilityBar } from "@/components/layout/SiteUtilityBar";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

export function SiteTopHeader() {
  const { header } = useSiteSettings();
  return (
    <>
      <SiteUtilityBar />
      <header className="BTS-glass-nav sticky top-0 z-50">
        <div className="container mx-auto flex h-[4.25rem] w-full items-center gap-3 px-4 lg:h-[4.5rem] lg:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <SiteLogo
              imageClassName="h-12 w-12 transition-transform duration-300 group-hover:scale-[1.04] sm:h-14 sm:w-14 lg:h-16 lg:w-16"
              nameClassName="text-base"
              textClassName="hidden sm:block"
              priority
            />
          </Link>

          <div className="hidden min-w-0 flex-1 justify-center lg:flex">
            <MainNav />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0 lg:gap-3">
            <CustomerAuthNav />
            {header.button.label && (
              <MenuAnchor
                item={header.button}
                className="hidden h-10 items-center rounded-lg bg-gold px-5 text-sm font-bold text-gold-foreground transition-colors hover:bg-gold-hover sm:inline-flex"
              >
                {header.button.label}
              </MenuAnchor>
            )}
            <SiteMobileNav />
          </div>
        </div>
      </header>
    </>
  );
}
