import type { Metadata } from "next";
import "./globals.css";
import { RouteLoadingBar } from "@/components/layout/RouteLoadingBar";
import { ScrollRevealAuto } from "@/components/motion/ScrollRevealAuto";
import { ThirdPartyStyles } from "@/components/motion/ThirdPartyStyles";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsProvider";
import { HeadTags } from "@/components/cms/HeadTags";
import { SiteTracking } from "@/components/cms/SiteTracking";
import { applyTitleFormat } from "@/lib/cms/site-config";
import { getSiteUrl } from "@/lib/cms/site-url";
import { getSeoSettings, getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  const [{ businessName }, seo] = await Promise.all([getSiteSettings(), getSeoSettings()]);
  const { googleVerification, bingVerification, shareImage, titleFormat } = seo;
  return {
    metadataBase: new URL(getSiteUrl()),
    // For pages without their own entry in Admin → Pages (login, quotes, account…).
    title: {
      default: `${businessName} | London Airport Transfers & Chauffeur Service 24/7`,
      template: applyTitleFormat(titleFormat, "%s", businessName),
    },
    description: "Pre-booked London taxi and airport transfers with transparent pricing and premium vehicles.",
    openGraph: {
      siteName: businessName,
      locale: "en_GB",
      type: "website",
      ...(shareImage ? { images: [shareImage] } : {}),
    },
    verification: {
      google: googleVerification || undefined,
      other: bingVerification ? { "msvalidate.01": bingVerification } : undefined,
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteSettings, { tracking }] = await Promise.all([getSiteSettings(), getSeoSettings()]);

  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body suppressHydrationWarning className="flex min-h-full flex-col overflow-x-hidden bg-background text-foreground">
        <HeadTags html={tracking.customHead} />
        <RouteLoadingBar />
        <ThirdPartyStyles />
        <ScrollRevealAuto />
        <SiteSettingsProvider settings={siteSettings}>
          <SessionProvider>{children}</SessionProvider>
          <SiteTracking tracking={tracking} />
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
