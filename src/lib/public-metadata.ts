import type { Metadata } from "next";

import { env } from "@/config/env";
import { normaliseSiteUrl, publicPageMetadata } from "@/config/public-pages";

/** Configured public site origin, or null (no production domain assumed). */
export const SITE_URL = normaliseSiteUrl(env.siteUrl);

/** Page metadata for a registered public page (Wave 8G, see config/public-pages). */
export function publicMetadata(path: string): Metadata {
  return publicPageMetadata(path, SITE_URL);
}
