"use client";

import Link from "next/link";
import type { IconType } from "react-icons";
import { FaFacebookF, FaGoogle, FaInstagram, FaLinkedinIn, FaTiktok, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { SiTrustpilot } from "react-icons/si";
import { ArrowRight, Clock, MapPin, Mail, Phone } from "lucide-react";
import { CookieSettingsButton } from "@/components/cms/SiteTracking";
import { MenuAnchor } from "@/components/layout/MenuAnchor";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";
import { telHref } from "@/lib/phone";
import { addressLine, hoursLine } from "@/lib/cms/site-config";
import { SOCIAL_NETWORKS, type SocialKey } from "@/lib/cms/types";

export function FullFooterSection() {
  const { whatsapp, phone, email, businessName, address, hours, social, footer } = useSiteSettings();
  return (
    <>
      {/* ── Pre-footer CTA band ── */}
      <section className="BTS-luxury-section-2 relative overflow-hidden py-16 md:py-20">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/cta-bg.jpg"
            alt=""
            aria-hidden
            className="BTS-media-cinematic absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="BTS-media-overlay" />
        </div>

        <div className="container relative z-10 mx-auto flex flex-col gap-8 px-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-ink">
              Book in under a minute
            </p>
            <h2 className="text-3xl tracking-tight text-foreground md:text-4xl">
              Ready to book your London transfer?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-body md:text-lg">
              Fixed fares, live flight monitoring and a licensed driver waiting
              for you — at every London airport, station and hotel.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              href="/#quote"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-gold px-7 text-sm font-bold text-gold-foreground transition-colors hover:bg-gold-hover"
            >
              Get a fixed quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={telHref(phone)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-7 text-sm font-semibold text-foreground transition-colors hover:border-gold hover:bg-white/5"
            >
              <Phone className="h-4 w-4 text-gold" />
              {phone}
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="theme-navy relative bg-navy-deep pb-8 pt-16 text-body md:pt-20">
        <div className="container relative mx-auto px-4">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-flow-col lg:grid-cols-[1.5fr] lg:auto-cols-fr lg:gap-10">
            {/* Brand + contact */}
            <div className="col-span-2 space-y-6 lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-3">
                <SiteLogo imageClassName="h-16 w-16" nameClassName="text-lg" />
              </Link>
              {footer.blurb && (
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{footer.blurb}</p>
              )}
              <ul className="space-y-3">
                <ContactRow icon={<Phone className="h-4 w-4" />} value={phone} href={telHref(phone)} />
                <ContactRow icon={<FaWhatsapp className="h-4 w-4" />} value={`+${whatsapp}`} href={`https://wa.me/${whatsapp}`} />
                <ContactRow icon={<Mail className="h-4 w-4" />} value={email} href={`mailto:${email}`} />
                <ContactRow icon={<MapPin className="h-4 w-4" />} value={addressLine(address)} />
                <ContactRow icon={<Clock className="h-4 w-4" />} value={hoursLine(hours)} />
              </ul>
              <SocialLinks social={social} />
            </div>

            {footer.columns.map((column) => (
              <FooterColumn key={column.id} title={column.title}>
                {column.links.map((item) => (
                  <li key={item.id}>
                    <MenuAnchor item={item} className="text-muted-foreground transition-colors duration-200 hover:text-gold">
                      {item.label}
                    </MenuAnchor>
                  </li>
                ))}
              </FooterColumn>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} {businessName}. All rights reserved.
              <span className="hidden sm:inline"> · Bookings handled by licensed operators.</span>
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {footer.bottomLinks.map((item) => (
                <MenuAnchor key={item.id} item={item} className="transition-colors hover:text-foreground">
                  {item.label}
                </MenuAnchor>
              ))}
              <CookieSettingsButton className="cursor-pointer transition-colors hover:text-foreground" />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="mb-5 text-sm font-semibold tracking-tight text-foreground">
        {title}
      </h4>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}

const SOCIAL_ICONS: Record<SocialKey, IconType> = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  x: FaXTwitter,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  linkedin: FaLinkedinIn,
  google: FaGoogle,
  trustpilot: SiTrustpilot,
};

/** Only the profiles filled in under Admin → Settings. */
function SocialLinks({ social }: { social: Partial<Record<SocialKey, string>> }) {
  const links = SOCIAL_NETWORKS.filter(({ key }) => social[key]);
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map(({ key, label }) => {
        const Icon = SOCIAL_ICONS[key];
        return (
          <a
            key={key}
            href={social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-body transition-colors duration-200 hover:border-gold hover:text-gold"
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        );
      })}
    </div>
  );
}

function ContactRow({
  icon,
  value,
  href,
}: {
  icon: React.ReactNode;
  value: string;
  href?: string;
}) {
  return (
    <li className="flex items-center gap-3 text-sm">
      <span className="flex-none text-gold">{icon}</span>
      {href ? (
        <a href={href} className="text-body transition-colors duration-200 hover:text-foreground">
          {value}
        </a>
      ) : (
        <span className="text-body">{value}</span>
      )}
    </li>
  );
}
