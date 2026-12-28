// Client-safe rules for page addresses and link targets.

/** First segments used by the app itself — pages and redirects can't take them. */
const RESERVED = new Set([
  "admin", "api", "account", "login", "signup", "forgot-password", "booking-summary", "payment", "quotes",
  "cms", "preview", "media", "images", "assets", "uploads", "_next",
]);

/** "/About-Us/" → "/about-us" */
export function normalisePath(input: string): string {
  let p = input.trim().toLowerCase();
  try {
    if (/^https?:\/\//.test(p)) p = new URL(p).pathname;
  } catch {
    // validated by the caller
  }
  p = `/${p.replace(/[?#].*$/, "").replace(/^\/+|\/+$/g, "")}`.replace(/\/{2,}/g, "/");
  return p;
}

export function isReservedPath(path: string): boolean {
  return RESERVED.has(path.split("/")[1] ?? "");
}

/** Returns an error message, or null when `path` is a valid page address. */
export function pagePathError(path: string): string | null {
  if (path.length > 190) return "The address is too long (max 190 characters).";
  if (!/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(path)) {
    return "Use only lowercase letters, numbers and hyphens, e.g. /airport-transfers/heathrow";
  }
  if (isReservedPath(path)) return `Addresses starting with /${path.split("/")[1]} are used by the booking system.`;
  return null;
}

/** Links an admin may enter: a path, an anchor, http(s), mailto: or tel:. Blocks javascript: and the like. */
export function isSafeUrl(url: string): boolean {
  return /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(url.trim());
}

export const isExternalUrl = (url: string) => /^https?:\/\//i.test(url);

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
