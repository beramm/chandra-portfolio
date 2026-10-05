"use client";

import { useEffect, useState } from "react";

/**
 * The only client component on the homepage: it adds `scrolled` to the sticky
 * navbar past 40px. Its children stay server-rendered.
 */
export default function ScrollHeader({
  children,
}: {
  children: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`topbar${scrolled ? " scrolled" : ""}`}>{children}</header>
  );
}
