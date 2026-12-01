import Link from "next/link";

import {
  PUBLIC_BRAND,
  PUBLIC_BRAND_DESCRIPTION,
  PUBLIC_FOOTER_NAV,
} from "@/config/public-navigation";

/** CMP-001 PublicFooter. Links only to implemented routes (owner decision F1). */
export function PublicFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="max-w-xs">
          <p className="font-semibold">{PUBLIC_BRAND}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{PUBLIC_BRAND_DESCRIPTION}</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {PUBLIC_FOOTER_NAV.map((group) => (
            <div key={group.label}>
              <h2 className="text-sm font-medium">{group.label}</h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
