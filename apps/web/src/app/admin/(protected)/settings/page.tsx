export const dynamic = "force-dynamic";

import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminPageContent } from "@/components/admin/AdminPageContent";
import { SettingsClient } from "@/components/admin/SettingsClient";
import { AdminAccountCard } from "@/components/admin/AdminAccountCard";
import { authStaff, requireStaff } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { maskedStripeKey, stripeMode } from "@/lib/stripe";

export default async function SettingsPage() {
  await requireStaff();
  const session = await authStaff();
  const settings = await getSiteSettings();

  // Only a masked summary goes to the browser — Stripe keys live in server env vars.
  const stripe = {
    mode: stripeMode(),
    maskedKey: maskedStripeKey(),
    webhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()),
  };

  return (
    <>
      <AdminTopbar title="Settings" />
      <AdminPageContent>
        <SettingsClient
          initial={settings}
          stripe={stripe}
        />
        {session?.user?.email && <AdminAccountCard currentEmail={session.user.email} />}
      </AdminPageContent>
    </>
  );
}
