import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { PUBLIC_BRAND, PUBLIC_BRAND_DESCRIPTION } from "@/config/public-navigation";
import { SITE_URL } from "@/lib/public-metadata";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: PUBLIC_BRAND, template: `%s · ${PUBLIC_BRAND}` },
  description: PUBLIC_BRAND_DESCRIPTION,
  // Absolute canonical/Open Graph URLs only when a public site URL is configured (Wave 8G).
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
