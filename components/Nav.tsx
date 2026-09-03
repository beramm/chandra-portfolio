"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

export default function Nav({ cvUrl }: { cvUrl?: string | null }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-heading text-lg font-semibold">
          chandra
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded px-2 py-1 text-sm transition-colors sm:px-3 ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          {cvUrl && (
            <a
              href={`${cvUrl}?download=1`}
              aria-label="Download CV"
              className="whitespace-nowrap rounded px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-3"
            >
              {/* Full label wraps and overflows the bar under 640px. */}
              <span className="sm:hidden">CV</span>
              <span className="hidden sm:inline">Download CV</span>
            </a>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
