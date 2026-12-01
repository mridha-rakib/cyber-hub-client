import { z } from "zod";

/**
 * Runtime-validated environment configuration.
 *
 * Only `NEXT_PUBLIC_*` variables are referenced explicitly so that Next.js can
 * inline them for the browser bundle. Add new variables to the schema below and
 * they will be validated the first time this module is imported.
 */
const envSchema = z.object({
  /**
   * Browser-facing API base. Either an absolute URL (local development) or a
   * same-origin path such as `/api/v1` (hosted Cloud UAT, where `src/proxy.ts`
   * forwards it to the API server-side).
   */
  NEXT_PUBLIC_API_URL: z
    .union([z.url(), z.string().regex(/^\/[A-Za-z0-9/_-]*$/, "must be an absolute URL or a /path")])
    .default("http://localhost:8000/api/v1"),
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
