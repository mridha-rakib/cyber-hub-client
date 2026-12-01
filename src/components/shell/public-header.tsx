"use client";

import { ChevronDown, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LANDING_ROUTE } from "@/config/navigation";
import {
  isNavGroup,
  PUBLIC_BRAND,
  PUBLIC_HEADER_NAV,
  type PublicNavLink,
} from "@/config/public-navigation";
import { ROUTES } from "@/constants";
import { useSession } from "@/hooks/use-session";

function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * CMP-001 PublicHeader. Desktop shows grouped links; below `lg` everything
 * collapses into one keyboard-operable dropdown menu.
 */
export function PublicHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={ROUTES.home}
          className="truncate rounded-sm font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {PUBLIC_BRAND}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PUBLIC_HEADER_NAV.map((entry) =>
              isNavGroup(entry) ? (
                <li key={entry.label}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-current={entry.links.some((link) => isCurrent(pathname, link.href))}
                        className="data-[current=true]:bg-accent"
                      >
                        {entry.label}
                        <ChevronDown aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {entry.links.map((link) => (
                        <NavMenuItem key={link.href} link={link} pathname={pathname} />
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              ) : (
                <li key={entry.href}>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="aria-[current=page]:bg-accent"
                  >
                    <Link
                      href={entry.href}
                      aria-current={isCurrent(pathname, entry.href) ? "page" : undefined}
                    >
                      {entry.label}
                    </Link>
                  </Button>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle />
          <HeaderAuth />
          <MobileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

function NavMenuItem({ link, pathname }: { link: PublicNavLink; pathname: string }) {
  const current = isCurrent(pathname, link.href);
  return (
    <DropdownMenuItem asChild>
      <Link
        href={link.href}
        aria-current={current ? "page" : undefined}
        className="aria-[current=page]:font-medium"
      >
        {link.label}
      </Link>
    </DropdownMenuItem>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  return (
    <div className="lg:hidden">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Open navigation menu">
            <Menu aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {PUBLIC_HEADER_NAV.map((entry, index) =>
            isNavGroup(entry) ? (
              <Fragment key={entry.label}>
                {index > 0 && !isNavGroup(PUBLIC_HEADER_NAV[index - 1]) && (
                  <DropdownMenuSeparator />
                )}
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {entry.label}
                </DropdownMenuLabel>
                {entry.links.map((link) => (
                  <NavMenuItem key={link.href} link={link} pathname={pathname} />
                ))}
                <DropdownMenuSeparator />
              </Fragment>
            ) : (
              <NavMenuItem key={entry.href} link={entry} pathname={pathname} />
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Same auth entry pattern as the public Consulting page. */
function HeaderAuth() {
  const { session, status } = useSession();
  if (status === "loading") return <Skeleton className="h-8 w-20" />;
  if (session) {
    return (
      <Button asChild variant="ghost">
        <Link href={ROLE_LANDING_ROUTE[session.user.role]}>Workspace</Link>
      </Button>
    );
  }
  return (
    <Button asChild variant="ghost">
      <Link href={ROUTES.login}>Sign in</Link>
    </Button>
  );
}
