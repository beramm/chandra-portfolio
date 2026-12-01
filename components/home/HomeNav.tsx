"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ScrollHeader from "@/components/home/ScrollHeader";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

/**
 * The site's only navbar. Transparent and sticky, so it reads as invisible at
 * rest: no fill, no border, no shadow. Past 40px the left identity block
 * collapses and the buttons pick up a blur, handled by ScrollHeader's
 * `scrolled` class.
 *
 * Client-side for `usePathname` alone, which drives the current-route state.
 * The old bordered `Nav` that used to render here on every route but `/` is
 * gone; see docs/paper-design-system.md §13.
 */
export default function HomeNav() {
  const pathname = usePathname();

  return (
    <ScrollHeader>
      <div className="who">
        <div className="avatar" aria-hidden>
          <Image
            src="/bram-avatar-frame-6.png"
            width={361}
            height={292}
            sizes="48px"
            alt=""
            loading="eager"
            unoptimized
          />
        </div>
        <div className="who-text">
          <b>Bram Raiskay Chandra</b>
          <span>AI Engineer</span>
        </div>
      </div>
      <div className="topbar-right">
        <nav className="topnav" aria-label="Main">
          {links.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <Link className="cta" href="/#contact">
          Contact me
        </Link>
      </div>
    </ScrollHeader>
  );
}
