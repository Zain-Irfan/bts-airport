# Project handoff — MRM Executive Voyage

> Read this first. It captures the operational knowledge that is **not** obvious from the
> code — deployment quirks, gotchas, and current state — so a fresh session can be productive
> immediately. (There is also `apps/web/CLAUDE.md` → `AGENTS.md` with a Next.js warning; read that too.)
>
> 🚀 **Hosting is a DigitalOcean server** — see "DigitalOcean server" below. The Vercel + Aiven sections are kept
> for history only; `DEPLOYMENT.md` is the even older Cloudways runbook.

## What this is
A booking website + admin panel for a London airport-taxi / private-transfer company.
Public marketing site, an online booking/quote flow with Stripe payments, and an admin
panel (staff) to manage bookings, drivers, vehicle types, contacts, and site settings.

- **Live site:** **https://mrmtaxi.co.uk** (DigitalOcean server, since 2026-11-17; `www.` redirects to it). DNS + registration at
  **Porkbun** (A `@` and `www` → 159.65.19.166). Old `bts-airport.vercel.app` (Vercel + Aiven) is retired — don't use it.
  `londonairporttaxiservices.co.uk` (also Porkbun) still points at the dead Cloudways server (206.189.112.199).
- **Brand name:** "MRM Executive Voyage" (renamed from "London Airport Taxi Services", which itself replaced "BTS"). The homepage hero heading is "MRM Taxi".
- **Git remote:** `github.com/Zain-Irfan/bts-airport` (repo still named bts-airport, **public**: never put
  secrets or personal data in it). Work happens on `mrm-redesign` (the branch `mrm-deploy` ships); `main` is far behind.

## Tech stack
| Thing | Version / detail |
|-------|------------------|
| Framework | **Next.js 16.2.4** (App Router, **Turbopack**) |
| React | 19.2.4 |
| Language | TypeScript |
| Styling | **Tailwind CSS v4** (config-less, tokens in `apps/web/src/app/globals.css`) |
| ORM | **Prisma 7.8** — ⚠️ requires a driver adapter (see below) |
| DB | **MySQL / MariaDB** |
| Email | **Resend** (`apps/web/src/lib/email.ts`, lazy-initialised) |
| Payments | **Stripe** Checkout (`stripe` SDK v23) |
| Node | **20.19.0** (Prisma 7 needs ≥ 20.19) |
| Hosting | **DigitalOcean droplet** (London) — Node + PM2 + Caddy + MySQL on one server |

## Repo layout
Monorepo-ish (root name `ukride-clone`, no npm workspaces). The real app is **`apps/web`**.
```
apps/web/
  src/app/            # App Router pages (public + /admin)
  src/components/     # UI; admin/ has the panel, layout/ has header/footer
  src/lib/            # prisma.ts, site-settings.ts, phone.ts, email.ts, auth
  src/app/globals.css # ⭐ the whole design system (CSS variables / tokens)
  prisma/schema.prisma
  public/assets/      # logo.jpeg lives here
  public/.htaccess    # legacy Cloudways Apache proxy rule (unused on Vercel)
  .claude/launch.json # dev server config (npm run dev, port 3000)
```

## Local development
```bash
cd apps/web
npm install
npm run dev        # → http://localhost:3000  (Turbopack)
```
- `.env` / `.env.local` in `apps/web` hold `DATABASE_URL`, `RESEND_API_KEY`,
  `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_*`, etc. **Never commit real secrets.**
- Local DB is MySQL via Laragon (`mysql://root:@localhost:3306/ukride` style).

## Database — Prisma 7 (IMPORTANT)
Prisma 7 **cannot** be constructed with `new PrismaClient()` alone — it needs a **driver adapter**.
See `apps/web/src/lib/prisma.ts`: it parses `DATABASE_URL` and passes
`new PrismaClient({ adapter: new PrismaMariaDb(config) })` using `@prisma/adapter-mariadb`.
- `build` script runs `prisma generate && next build`.
- After schema changes: `npx prisma generate` and `npx prisma db push` (or migrate).
- ⚠️ `@/lib/site-settings.ts` imports Prisma → it is **server-only**. Do NOT import it (or
  `@/lib/prisma`) into a client component — it drags the mariadb driver into the browser
  bundle and fails with `Can't resolve 'fs'`. Client-safe phone helper lives in `@/lib/phone.ts`.

## Deployment — Vercel (RETIRED — history only)
- Vercel builds **every push** to GitHub automatically (`vercel.json`: `npm install` + `npm run build`).
  Pushes to `mrm-redesign` currently deploy as **Production** → https://bts-airport.vercel.app.
  Other deployment URLs (`bts-airport-<hash>-…vercel.app`) are behind Vercel login (deployment protection).
- **Env vars live in Vercel → Project → Settings → Environment Variables** (none in git). Vercel reads
  them **only at deploy time** → after adding/changing one, **Redeploy**.
- **The database must be hosted** (Vercel can't reach Laragon's `localhost` MySQL). Hosted MySQL over TLS:
  `DATABASE_SSL=true` + `DATABASE_SSL_CA` (PEM) — see `src/lib/prisma.ts`.
- **DB = Aiven for MySQL (free plan), MySQL 8.4, in Singapore (DigitalOcean)**, db `defaultdb`, TLS with the Aiven CA.
  `vercel.json` pins functions to `sin1` to sit next to it — if the DB moves (e.g. to Europe for UK customers),
  change `regions` too. `prisma.ts` sets `connectTimeout: 10_000` (the mariadb driver's 1s default times out on TLS to Aiven).
  It also caps the pool (`connectionLimit: 3`, `minimumIdle: 1` — 0 makes the pool never connect, `idleTimeout: 60`): Aiven free allows only ~46
  connections and the driver's defaults (10 per instance, held 30 min) exhausted them ("Too many connections").
  Local copies of the Aiven creds: `apps/web/.env.aiven` + `.env.aiven-ca.pem` (git-ignored).
- **Uploads are stored in the DB** (`uploads` table, `src/lib/upload-image.ts` → `saveUpload`), served at
  `/api/uploads/<id>.<ext>` — Vercel's filesystem is read-only, so writing to `public/` 500s there. Vehicle
  images are public (CDN-cached); driver licences are `isPrivate` → staff-only (admin previews use `unoptimized`).
- In-memory caches (route distance, geocode, autocomplete) are per serverless instance — fine, just fewer hits.
- Deployment history/status is visible without a Vercel login via GitHub's deployments API
  (`api.github.com/repos/Zain-Irfan/bts-airport/deployments`).

## DigitalOcean server (LIVE since 2026-11-17 — replaced Vercel + Aiven)
- **Droplet `mrm-web`**: London (LON1), Ubuntu 24.04, Basic Regular 1 vCPU / 2 GB / 50 GB, weekly DO backups. IP **159.65.19.166**.
  SSH: `ssh -i ~/.ssh/mrm_digitalocean root@159.65.19.166` (key on the dev PC; password login disabled). ufw allows 22/80/443 only; fail2ban; unattended-upgrades; 2 GB swap; TZ Europe/London.
- **Stack**: Node 22 + PM2 (process `mrm-web`, runs as user `mrm`, `pm2-mrm` systemd unit) → Caddy (`/etc/caddy/Caddyfile`, auto-HTTPS) →
  MySQL 8.0 local, db/user `mrm`, password in `/home/mrm/secrets/db_password`. Caddy serves `mrmtaxi.co.uk` (+ `www` redirect) and
  the test alias https://159-65-19-166.sslip.io. Site URL env (`NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`) = https://mrmtaxi.co.uk.
- **Layout**: `/home/mrm/releases/<ts>` (last 3 kept), `/home/mrm/current` → live release, env in `/home/mrm/shared/.env.production.local`
  (symlinked into each release), PM2 config `/home/mrm/ecosystem.config.cjs`.
- **Deploy**: push to GitHub, then `ssh … root@159.65.19.166 mrm-deploy` (clones `mrm-redesign`, builds beside the live release, switches the
  symlink, `pm2 reload` — zero downtime; a failed build leaves the live site untouched). No auto-deploy from GitHub yet.
- **Backups**: `/usr/local/bin/mrm-backup` nightly 02:30 → `/var/backups/mrm/*.sql.gz` (14 days). Restore: `gunzip -c FILE | mysql mrm`.
- **Start args must be `-H localhost` + `NODE_OPTIONS=--dns-result-order=ipv4first`** (in the PM2 config, not in git). With `-H 127.0.0.1` Next treats
  the rewrites in `src/proxy.ts` as external, so new/moved/draft pages answer 500; with `localhost` alone it binds IPv6 only and Caddy can't reach it.
  To test proxy changes locally, send `X-Forwarded-Proto: https`.
- **Gotchas**: run PM2 as `mrm` *from /home/mrm* (`sudo -u mrm -H bash -lc "cd /home/mrm && pm2 …"`) — from /root it fails with `spawn node EACCES`.
  DB user `mrm` uses `mysql_native_password`: with MySQL 8's default `caching_sha2_password` the mariadb driver fails after every
  MySQL restart ("RSA public key is not available client side").
- **Cutover done** (data copied from Aiven 16:32, DNS switched, URLs updated). **Stripe is LIVE** (`sk_live_`, UK/GBP): webhook
  endpoint `https://mrmtaxi.co.uk/api/payments/stripe/webhook` (4 checkout.session.* events) + `STRIPE_WEBHOOK_SECRET` set.
  Left: pause the Vercel project and Aiven.
- **Changing a secret/setting**: `ssh … -t root@159.65.19.166 mrm-set-env NAME` — prompts with hidden input (keeps secrets out of
  chat/history), validates Stripe key formats, backs up the env file, `pm2 reload`s. `NEXT_PUBLIC_*` are baked at build → run `mrm-deploy` after.

## Admin panel & site settings
- Admin at `/admin` (login `/admin/login`). Auth via `authStaff()` in `@/lib/auth`.
- **Every admin page must start with `await requireStaff()`** (`@/lib/auth`), before loading data. The layout's check alone is not enough:
  Next renders the page alongside the layout, so the page's data would be sent in the redirect's body.
- **Admin → Settings** edits DB-backed values that update the whole site **instantly, no
  redeploy**: WhatsApp number, **Call/Phone number**, contact email. (Stripe keys are env vars only; Settings shows a masked status.)
  Backed by the `Setting` model; read via `getSiteSettings()` (server) / `useSiteSettings()`
  (client) / `SiteSettingsProvider`.
- All phone/WhatsApp/email displays site-wide are wired to these settings — no hardcoded
  contact info remains in the pages.
- **Admin → Settings → Admin account** (`AdminAccountCard` → `PATCH /api/admin/account`): each admin changes their own login
  email/password; needs the current password, then signs out.
- Public pages are **prerendered and cached**, so admin saves to settings/vehicle types call
  `refreshPublicPages()` (`src/lib/site-cache.ts` → `revalidatePath("/", "layout")`). New admin routes that change
  public content must call it too. The homepage fleet comes from active vehicle types (`src/lib/home-fleet.ts`).

## Pricing (server is the source of truth)
- Fare = vehicle rates (DB `VehicleType`: base, per-mile, minimum, promo %) × route miles, plus a
  **£16 Meet & Greet** fee for airport pickups (unless the customer opts out). Maths lives in
  `src/lib/booking-pricing.ts` and is shared by the quotes page, booking summary and payment API.
- Route miles come from the server (`src/lib/route-distance.ts` → **Geoapify** geocoding + routing via `src/lib/geoapify.ts`; cached),
  exposed at `/api/route-distance` (also returns the route line for the map); if Geoapify fails, every side uses the same 28-mile fallback.
- `/api/quote` returns the confirmed price shown on the booking summary, and
  `/api/payments/stripe/checkout` **recalculates it again** (`src/lib/booking-quote.ts`) —
  prices in the URL / request body are never charged.
- **Maps = Geoapify, not Google** (Google now needs a billing deposit). One server-side key, `GEOAPIFY_API_KEY`
  (free plan ~3,000 credits/day, no card), powers routing, address autocomplete (`/api/places/autocomplete`
  → `AddressInput`) and the Leaflet route map's tiles (`/api/map-tiles/...`). The key never reaches the browser,
  so changing it needs only a restart, not a rebuild. Don't restrict that key by HTTP referrer (calls are server-side).
- **Pinned places:** `src/lib/known-places.ts` lists London airports/terminals + main stations with verified coordinates.
  They're shown first in suggestions (Geoapify ranks them below businesses named after them) and pricing uses their
  exact coordinates when the address is one of their labels. Airport labels must contain "Airport" (meet & greet trigger).

## Payments (Stripe Checkout)
- Flow: booking summary → `POST /api/payments/stripe/checkout` (server re-prices, creates a
  `PaymentSession`, opens a Stripe Checkout page) → Stripe → `/payment/success/<paymentSessionId>`.
- The booking is created by `fulfilPaymentSession()` once Stripe says the session is **paid** and the
  amount matches — from the webhook (`/api/payments/stripe/webhook`, signature-verified) *or* the
  success page, whichever comes first. A `SELECT … FOR UPDATE` lock stops double bookings.
- Local testing: Stripe test keys + card `4242 4242 4242 4242`; webhooks via `stripe listen`.

## Emails (`src/lib/email.ts`)
- Sender is `EMAIL_FROM` = `MRM Executive Voyage <bookings@mrmtaxi.co.uk>`. The domain is verified in Resend (Ireland, since 2026-12-30) through 4 Porkbun
  records: TXT `resend._domainkey`, CNAME `rsend`, CNAME `send`, TXT `_dmarc`. `bookings@` is a real Porkbun
  mailbox (webmail: https://webmail.porkbun.email), and the domain's other addresses forward into it (the root MX/SPF records).
- Business alerts (new paid booking, contact form, driver application) go to the **contact email in Admin → Settings**; customers' replies go there too.
- Resend's SDK returns errors instead of throwing: always send through `deliver()`, which logs `[email] … not sent` (PM2 error log).
- Escape visitor-typed text with `esc()`. To test without sending, point `RESEND_BASE_URL` at a local fake server.

## Design system
- Everything is themed through **CSS variables in `apps/web/src/app/globals.css`** (`:root`,
  `.dark`, and the `.admin-dark` / admin `--adm-*` tokens). Change colors there, not per-page.
- Current palette is **navy & gold on ivory**: navy `#0B1F3A` (header, hero, bands, footer
  `#071427`), gold `#F5B21B` (matches the MRM logo) for CTAs/highlights only — `text-gold-ink` is `#8A5D00` on light, `#F9C543` on navy, ivory `#F7F5F0` page bg, white cards.
  Headings use Plus Jakarta Sans (the old Cormorant serif was dropped).
- **Theming model:** `:root` = light content. Add `theme-navy` to a section (the legacy
  `.BTS-luxury-section-*`, `.BTS-glass-nav`, `.BTS-section-onyx` and `.admin-dark` get it
  automatically) to flip tokens to white-on-navy; `theme-light` flips back (e.g. the white
  booking card inside the hero). So use semantic classes — `text-foreground`, `text-body`,
  `text-muted-foreground`, `bg-card`, `bg-surface`, `border-border`, `text-gold-ink` (gold
  text with AA contrast), `bg-gold text-gold-foreground` (CTA) — **never hardcoded hex**.
- `.BTS-*` class names are the (legacy-named) design-system utilities — **keep the prefix**,
  it is just a CSS namespace, not the brand.

## Current state / recently done
- Rebranded BTS → "London Airport Taxi Services" → **"MRM Executive Voyage"** (name, titles, alt text, emails, payment description, logo).
- Full monochrome recolor (removed all purple), then replaced by the navy/gold system.
- Homepage re-laid out: utility bar + header with "Book now", hero with white quote card,
  stats/accreditation strip, how-it-works, airport + fleet grids, two-column FAQ, new footer.
- Logo is `public/assets/logo-mrm.png` (512×512, round, transparent outside the circle) — also `app/icon.png` / `app/apple-icon.png`. Old `logo.jpeg` is unused.
- Admin Create/Edit/Delete bookings (modal + confirm), vehicle-type dropdown.
- Call/Phone number added to Admin Settings and wired site-wide.

## Website content admin (SEO)
Admin → **Pages, Images, Menus, Redirects, SEO Settings, Settings**. Code in `src/lib/cms/`, `src/components/cms/` (public), `src/components/admin/cms/` (screens).
- **`pages` rows store only what admins changed**; the defaults are in `src/lib/cms/builtin-pages.ts`. A new coded public page must be added there
  and use `builtinMetadata()` + `<PageExtras>` like its neighbours. Admin-made pages render at the internal route `/cms/<id>`; `/preview/<id>` is staff-only.
- **`src/proxy.ts`** (Next 16's middleware) does moved slugs, redirects, drafts → 404. It reads an in-memory route table (`routes.ts`, 10 s TTL,
  cleared on save), so rows edited directly in the DB take up to 10 s.
- Changing a published slug adds a 301 and rewrites menu/content links (`move-page.ts`). Don't hardcode redirects in `next.config.ts`.
- All admin input is validated in `validate.ts`; rich text is a small Markdown subset rendered as React elements, never raw HTML. Only the
  custom code boxes accept scripts. `/api/admin/settings` refuses unknown keys: add new ones to `settingsFields`.
- GTM, GA4 and custom scripts load only after the visitor accepts cookies (UK PECR), and never on `/admin` or `/preview`.
- `robots.txt` and `sitemap.xml` are app routes. No rating/review schema is emitted because the review figures are unverified.
- Not editable field by field: card/list microcopy inside the designs, and the privacy/terms body (use "show only my sections" for those).

### Schema changes and deploys
`mrm-deploy` does **not** touch the database. For a schema change: `mrm-backup`, generate SQL with
`npx prisma migrate diff --from-schema <old> --to-schema prisma/schema.prisma --script`, check it only adds things, pipe it into
`ssh … 'mysql mrm'`, then `mrm-deploy`. (Done this way for the website admin on 2026-12-28.)

## Known open items / watch-list
- `ADMIN_EMAIL` and `RESEND_TEST_EMAIL` in the server env are leftovers; the code no longer reads them.
- **Rating/review figures are hardcoded** in 7 files (`grep -rE "1,?538" apps/web/src`): replace with the client's verified figures or remove.
- `bts-airport.vercel.app` is still online and uses the old Aiven DB, so bookings made there never reach the live site. Pause it.
- Payments switched from Revolut to Stripe. `payment_sessions.revolutOrderId` and the `revolut_secret_key` settings row are leftovers.
- Social links: the footer shows only profiles filled in under Admin → Settings (none yet).
- **An SEO login is a full staff login** (bookings, customer details, licences). A restricted content-editor role doesn't exist yet.
- Contact details (phone, WhatsApp, email) are set to real values in Admin → Settings.

## Rendering / SEO gotchas
- **Don't add a root `app/loading.tsx`** (or one on indexed public pages). It wraps the page in a
  Suspense boundary, so the server HTML hides the content in a `<div hidden id="S:0">` until JS reveals
  it, and `notFound()` returns HTTP 200 instead of 404. Navigation feedback comes from
  `RouteLoadingBar` (listens for the `ukride-route-start` event). Admin keeps its own loading.tsx.
- Every page sets `export const metadata = { title, description }`; the root layout turns the title
  into "<title> | MRM Executive Voyage". Private/step pages (login, quotes, booking-summary, payment,
  account, admin) are `noindex`. Client pages put metadata in a sibling `layout.tsx` (see drive-with-us).
- React 19.2 reveals streamed boundaries on the next animation frame, so in a **hidden/background
  browser tab** you may see a leftover hidden `S:0` copy — that's a test artefact, not a bug.

## Conventions
- Commit only when asked; branch off `main` if needed. Co-author trailer used on commits.
- After editing previewable code, verify via the dev server before claiming done.
- On Windows/Laragon the shell is Git Bash or PowerShell; deploy shell is Debian bash (SSH).
