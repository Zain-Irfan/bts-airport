import { Resend } from "resend";
import { getSiteSettings } from "@/lib/site-settings";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY ?? "placeholder");
  return _resend;
}
const FROM = process.env.EMAIL_FROM || "MRM Executive Voyage <bookings@bts.uk>";

/** Customer-typed text must never reach an email as HTML. */
const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Resend reports refusals in its reply instead of throwing, so check it: every failure is logged and thrown. */
async function deliver(kind: string, mail: { to: string; subject: string; html: string; replyTo?: string }) {
  const { error } = await getResend().emails.send({
    from: FROM,
    ...mail,
    subject: mail.subject.replace(/\s+/g, " "),
  });
  if (error) {
    console.error(`[email] ${kind} not sent: ${error.name}: ${error.message}`);
    throw new Error(error.message);
  }
}

/** The contact email in Admin → Settings: receives every business alert and customers' replies. */
const businessEmail = async () => (await getSiteSettings()).email;

export type BookingEmailData = {
  customerName: string;
  customerEmail: string;
  bookingId: string;
  pickup: string;
  dropoff: string;
  date: string;   // formatted e.g. "12 June 2026"
  time: string;
  passengers: number;
  luggage: number;
  vehicleType?: string | null;
  fare?: number | null;
  flightNumber?: string | null;
  meetGreet?: boolean;
};

export async function sendBookingConfirmationEmail(data: BookingEmailData) {
  const fareStr = data.fare ? `£${Number(data.fare).toFixed(2)}` : null;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Booking Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:#0B1F3A;border-bottom:3px solid #F5B21B;padding:32px 32px 24px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;letter-spacing:-0.5px;">MRM Executive Voyage</h1>
              <p style="margin:8px 0 0;color:#F9C543;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">Airport Transfers · Chauffeur Services · Taxi</p>
            </td>
          </tr>

          <!-- Success banner -->
          <tr>
            <td style="background:#ecfdf5;padding:20px 32px;border-bottom:1px solid #d1fae5;text-align:center;">
              <p style="margin:0;color:#065f46;font-size:15px;font-weight:700;">✅ Booking Confirmed!</p>
              <p style="margin:4px 0 0;color:#047857;font-size:13px;">Your transfer has been successfully booked.</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 20px;color:#374151;font-size:14px;">Hi <strong>${esc(data.customerName)}</strong>,</p>
              <p style="margin:0 0 24px;color:#374151;font-size:14px;line-height:1.6;">
                Thank you for booking with MRM Executive Voyage. Here are your booking details:
              </p>

              <!-- Booking ref -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:10px;margin-bottom:20px;">
                <tr>
                  <td style="padding:14px 18px;">
                    <p style="margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#9ca3af;">Booking Reference</p>
                    <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#111827;font-family:monospace;">${esc(data.bookingId)}</p>
                  </td>
                </tr>
              </table>

              <!-- Journey details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:10px;margin-bottom:20px;border:1px solid #e5e7eb;">
                <tr>
                  <td style="padding:16px 18px 12px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#9ca3af;">Journey Details</p>
                  </td>
                </tr>
                ${row("📍 Pickup", data.pickup)}
                ${row("🏁 Drop-off", data.dropoff)}
                ${row("📅 Date", `${data.date} at ${data.time}`)}
                ${row("👥 Passengers", String(data.passengers))}
                ${row("🧳 Luggage", String(data.luggage))}
                ${data.vehicleType ? row("🚗 Vehicle", data.vehicleType) : ""}
                ${data.flightNumber ? row("✈️ Flight", data.flightNumber) : ""}
                ${data.meetGreet ? row("🤝 Meet & Greet", "Included") : ""}
                ${fareStr ? row("💷 Total Paid", fareStr) : ""}
              </table>

              <p style="margin:0 0 8px;color:#374151;font-size:13px;line-height:1.6;">
                Your driver will be in touch before your journey. If you have any questions, reply to this email or contact us via WhatsApp.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;text-align:center;">
              <p style="margin:0;color:#9ca3af;font-size:12px;">MRM Executive Voyage · London, United Kingdom</p>
              <p style="margin:6px 0 0;color:#9ca3af;font-size:11px;">This is an automated confirmation email.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  await deliver("booking confirmation", {
    to: data.customerEmail,
    replyTo: await businessEmail(),
    subject: `Booking Confirmed – ${data.pickup} → ${data.dropoff} on ${data.date}`,
    html,
  });
}

/* ─── New booking: alert the business ───────────────────────────────────── */
export async function sendBookingAlertEmail(
  data: BookingEmailData & { customerPhone: string; vias: string[]; returnTrip?: string | null },
) {
  await deliver("booking alert", {
    to: await businessEmail(),
    replyTo: data.customerEmail,
    subject: `New booking: ${data.date} ${data.time}, ${data.pickup} → ${data.dropoff}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
        <h2 style="color:#0B1F3A;margin:0 0 16px;">New paid booking</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:10px;border:1px solid #e5e7eb;">
          ${row("Date", `${data.date} at ${data.time}`)}
          ${row("Pickup", data.pickup)}
          ${data.vias.length ? row("Via", data.vias.join(" → ")) : ""}
          ${row("Drop-off", data.dropoff)}
          ${data.returnTrip ? row("Return", data.returnTrip) : ""}
          ${data.flightNumber ? row("Flight", data.flightNumber) : ""}
          ${row("Meet & Greet", data.meetGreet ? "Yes" : "No")}
          ${row("Passengers", String(data.passengers))}
          ${row("Luggage", String(data.luggage))}
          ${data.vehicleType ? row("Vehicle", data.vehicleType) : ""}
          ${data.fare ? row("Paid", `£${Number(data.fare).toFixed(2)}`) : ""}
          ${row("Customer", data.customerName)}
          ${row("Phone", data.customerPhone)}
          ${row("Email", data.customerEmail)}
          ${row("Reference", data.bookingId)}
        </table>
        <p style="margin-top:20px;"><a href="${process.env.NEXT_PUBLIC_APP_URL || ""}/admin/bookings" style="background:#F5B21B;color:#0B1F3A;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Open bookings</a></p>
      </div>`,
  });
}

/* ─── Contact form: notify admin ─────────────────────────────────────────── */
export async function sendContactNotificationEmail(data: {
  name: string; email: string; phone?: string | null; message: string;
}) {
  await deliver("contact alert", {
    to: await businessEmail(),
    replyTo: data.email,
    subject: `New contact message from ${data.name}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:24px;">
        <h2 style="color:#333333;margin-bottom:16px;">New Contact Message</h2>
        <p><strong>Name:</strong> ${esc(data.name)}</p>
        <p><strong>Email:</strong> ${esc(data.email)}</p>
        ${data.phone ? `<p><strong>Phone:</strong> ${esc(data.phone)}</p>` : ""}
        <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:8px;border-left:4px solid #333333;">
          <p style="margin:0;white-space:pre-wrap;">${esc(data.message)}</p>
        </div>
      </div>`,
  });
}

/* ─── Contact form: confirm to sender ───────────────────────────────────── */
export async function sendContactConfirmationEmail(data: { name: string; email: string }) {
  await deliver("contact reply", {
    to: data.email,
    replyTo: await businessEmail(),
    subject: "We received your message — MRM Executive Voyage",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:24px;">
        <h2 style="color:#333333;">Thanks for getting in touch, ${esc(data.name)}!</h2>
        <p>We've received your message and will get back to you within <strong>24 hours</strong>.</p>
        <p style="color:#6b7280;font-size:13px;">MRM Executive Voyage · London, United Kingdom</p>
      </div>`,
  });
}

/* ─── Driver application: confirm to applicant ──────────────────────────── */
export async function sendDriverApplicationEmail(data: { name: string; email: string }) {
  await deliver("driver application reply", {
    to: data.email,
    replyTo: await businessEmail(),
    subject: "Application received — MRM Executive Voyage",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:24px;">
        <h2 style="color:#333333;">Hi ${esc(data.name)}, we've received your application!</h2>
        <p>Thank you for applying to drive with MRM Executive Voyage. Our team will review your details and contact you within <strong>48 hours</strong>.</p>
        <p style="color:#6b7280;font-size:13px;">MRM Executive Voyage · London, United Kingdom</p>
      </div>`,
  });
}

/* ─── Driver application: notify admin ──────────────────────────────────── */
export async function sendDriverApplicationAdminEmail(data: { name: string; email: string; phone: string }) {
  await deliver("driver application alert", {
    to: await businessEmail(),
    replyTo: data.email,
    subject: `New driver application from ${data.name}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:24px;">
        <h2 style="color:#333333;">New Driver Application</h2>
        <p><strong>Name:</strong> ${esc(data.name)}</p>
        <p><strong>Email:</strong> ${esc(data.email)}</p>
        <p><strong>Phone:</strong> ${esc(data.phone)}</p>
        <p style="margin-top:16px;"><a href="${process.env.NEXT_PUBLIC_APP_URL || ""}/admin/drivers" style="background:#333333;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Review in Admin →</a></p>
      </div>`,
  });
}

/* ─── Driver approved / rejected ─────────────────────────────────────────── */
export async function sendDriverStatusEmail(data: {
  name: string; email: string; status: "APPROVED" | "REJECTED"; reviewNotes?: string | null;
}) {
  const approved = data.status === "APPROVED";
  await deliver("driver decision", {
    to: data.email,
    replyTo: await businessEmail(),
    subject: approved ? "Your application has been approved — MRM Executive Voyage" : "Update on your MRM Executive Voyage application",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;padding:24px;">
        <h2 style="color:${approved ? "#065f46" : "#991b1b"};">${approved ? "🎉 Congratulations, you're approved!" : "Application update"}</h2>
        <p>Hi ${esc(data.name)},</p>
        ${approved
          ? `<p>Your driver application has been <strong>approved</strong>. Welcome to MRM Executive Voyage! Our team will be in touch with next steps.</p>`
          : `<p>Unfortunately your application was <strong>not approved</strong> at this time.</p>`
        }
        ${data.reviewNotes ? `<div style="margin-top:12px;padding:12px;background:#f9fafb;border-radius:8px;"><strong>Notes:</strong> ${esc(data.reviewNotes)}</div>` : ""}
        <p style="color:#6b7280;font-size:13px;margin-top:24px;">MRM Executive Voyage · London, United Kingdom</p>
      </div>`,
  });
}

function row(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:8px 18px;border-bottom:1px solid #f3f4f6;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="width:130px;font-size:12px;color:#6b7280;font-weight:600;vertical-align:top;">${label}</td>
            <td style="font-size:13px;color:#111827;font-weight:500;">${esc(value)}</td>
          </tr>
        </table>
      </td>
    </tr>
  `;
}
