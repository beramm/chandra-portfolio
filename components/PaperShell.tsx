"use client";

import { usePathname } from "next/navigation";
import HomeNav from "@/components/home/HomeNav";

/**
 * The public page shell: paper ground, one navbar, one footer.
 *
 * Every public route renders inside `.paper-page`, so the fixed texture layer,
 * the ink tokens and the zero-specificity link reset are in scope everywhere.
 * `/admin` opts out entirely and keeps the plain Tailwind look; it is a private
 * tool, and paper texture would only slow down the person using it.
 *
 * `footer` arrives as a prop rather than being imported here so `Contacts` can
 * stay a Server Component.
 */
export default function PaperShell({
  footer,
  children,
}: {
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return (
      <div id="main" className="flex-1">
        {children}
      </div>
    );
  }

  // Routes that end by fading the paper ground out to white: the homepage below
  // the folder stack, the About page below its skills, the projects index below
  // its grid, and a project page below the sheet. The wash itself lives in the
  // page, but the footer sits outside #main and needs its own white backing
  // keyed off this (app/paper.css).
  const fades =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/projects" ||
    /^\/projects\/[^/]+$/.test(pathname);

  return (
    <div className="paper-page flex-1" data-fade={fades ? "" : undefined}>
      <HomeNav />
      <div id="main">{children}</div>
      {footer}
    </div>
  );
}
