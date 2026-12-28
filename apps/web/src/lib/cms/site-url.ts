import { getAppBaseUrl } from "@/lib/app-url";

/** Public origin without a trailing slash, for canonicals, the sitemap and structured data. */
export const getSiteUrl = () => getAppBaseUrl() || "https://mrmtaxi.co.uk";
