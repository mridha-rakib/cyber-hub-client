import type { MetadataRoute } from "next";

import { sitemapEntries } from "@/config/public-pages";
import { SITE_URL } from "@/lib/public-metadata";

/**
 * Wave 8G sitemap: indexable public pages only (no workspace, account,
 * admin or donation routes, and no unpublished legal pages). Empty until a
 * public site URL is configured.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(SITE_URL);
}
