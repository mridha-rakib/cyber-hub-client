import type { MetadataRoute } from "next";

import { robotsConfig } from "@/config/public-pages";
import { SITE_URL } from "@/lib/public-metadata";

/** Wave 8G robots.txt. A crawler hint only: the backend authorises every request. */
export default function robots(): MetadataRoute.Robots {
  return robotsConfig(SITE_URL);
}
