"use client";

import { useEffect, useRef, useState } from "react";

/** Shortest time the cover stays up, measured from navigation start. */
const MIN_HOLD_MS = 1400;
/** Matches the .splash transition in app/globals.css. */
const LIFT_MS = 500;

/**
 * Full-screen intro shown once per browser session on the first page open.
 *
 * The markup renders on the server and the styling is CSS (see the splash block
 * in app/globals.css), so the overlay is painted in the very first frame rather
 * than appearing after hydration. It then stays up until React has hydrated:
 * this effect does not run until it has, so covering hydration is exactly what
 * the splash does. `MIN_HOLD_MS` keeps a fast hydration from making it flicker,
 * and the CSS carries a 6s fallback lift in case this never runs at all.
 *
 * The inline script in app/layout.tsx marks skipped loads (repeat views in the
 * session, /admin, reduced motion) before the first paint.
 */
export default function SplashScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    // Already hidden by CSS on a skipped load; just drop the node.
    if (document.documentElement.getAttribute("data-splash") === "skip") {
      const done = setTimeout(() => setMounted(false), 0);
      return () => clearTimeout(done);
    }

    // performance.now() is time since navigation start, so this is how long the
    // cover has actually been up, hydration included.
    const held = performance.now();
    const wait = Math.max(0, MIN_HOLD_MS - held);

    let remove: ReturnType<typeof setTimeout>;
    const lift = setTimeout(() => {
      ref.current?.classList.add("is-out");
      remove = setTimeout(() => setMounted(false), LIFT_MS + 100);
    }, wait);

    return () => {
      clearTimeout(lift);
      clearTimeout(remove);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className="splash" ref={ref} aria-hidden>
      <div className="splash-mask">
        <p className="splash-word font-heading text-4xl font-bold tracking-tight sm:text-6xl">
          chandra
          <span className="splash-dot">.</span>
        </p>
      </div>
    </div>
  );
}
