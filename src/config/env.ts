import { z } from "zod";

/**
 * Runtime-validated environment configuration.
 *
 * Only `NEXT_PUBLIC_*` variables are referenced explicitly so that Next.js can
 * inline them for the browser bundle. Add new variables to the schema below and
 * they will be validated the first time this module is imported.
 */
const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:8000/api/v1"),
  /**
   * Public site origin used for canonical URLs, Open Graph URLs, the sitemap
   * and robots.txt (Wave 8G). Optional: without it those absolute URLs are
   * simply not emitted (no production domain is assumed).
   */
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
});

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  throw new Error("Invalid environment variables");
}

export const env = {
  apiUrl: parsed.data.NEXT_PUBLIC_API_URL,
  siteUrl: parsed.data.NEXT_PUBLIC_SITE_URL,
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",
} as const;
