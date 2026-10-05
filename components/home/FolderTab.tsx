"use client";

import { useRef } from "react";

/**
 * The tab above a folder card. Clicking it scrolls the stack to that card's
 * own position, the way pulling a tab brings its folder to the front: the card
 * lands pinned under the top bar with the later cards still stacked below it,
 * and tab 1 scrolls back to the top of the stack, which unstacks everything.
 *
 * It scrolls rather than links because the card already carries "View case" for
 * the project page.
 */
/** Length of the scroll animation. */
const DURATION_MS = 550;

export default function FolderTab({
  index,
  total,
  name,
}: {
  index: number;
  total: number;
  name: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  function goToCard() {
    const card = ref.current?.closest(".folder") as HTMLElement | null;
    const stack = card?.parentElement;
    if (!card || !stack) return;

    // The stack's rect is in viewport pixels, `offsetTop` in the element's own
    // pixels; the wide-display zoom in app/paper.css scales one and not the
    // other. Measuring the container both ways gives the exact factor without
    // hardcoding the zoom steps.
    const stackRect = stack.getBoundingClientRect();
    const zoom = stack.offsetHeight
      ? stackRect.height / stack.offsetHeight
      : 1;

    // The card's LAYOUT position, not its current one. Neither a rect nor
    // `offsetTop` gives that on its own: both report where a stuck card is
    // sitting right now, so every pinned card claims the same position (all
    // three read offsetTop 1664 when cases 1-3 were stacked) and the target
    // came out as wherever the page already was. Dropping sticky for the one
    // synchronous read is what makes offsetTop mean "where this card lives in
    // the flow" again; nothing paints in between, so there is no flicker.
    const stackTop = stackRect.top + window.scrollY;
    const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
    const inlinePosition = card.style.position;
    card.style.position = "static";
    const layoutTop = card.offsetTop;
    card.style.position = inlinePosition;

    const target = stackTop + (layoutTop - stickyTop) * zoom;

    // No animation when it cannot be seen: rAF is frozen in a background tab,
    // so a tween there would never advance and the scroll would never land.
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.visibilityState !== "visible";
    if (reduced) {
      window.scrollTo({ top: target, behavior: "instant" });
      return;
    }

    // Hand-run rather than `behavior: "smooth"`. The native animation is
    // cancelled by anything that touches the scroll position while it runs --
    // trackpad inertia, scroll anchoring as the sticky cards reflow -- and
    // scrolling BACK up the stack is exactly when that happens, so the click
    // did nothing. Writing each frame ourselves cannot be pre-empted.
    const from = window.scrollY;
    const distance = target - from;
    if (Math.abs(distance) < 1) return;

    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      // easeInOutCubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo({ top: from + distance * eased, behavior: "instant" });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  return (
    <button
      type="button"
      ref={ref}
      className="folder-tab"
      onClick={goToCard}
      aria-label={`Scroll to case ${index + 1} of ${total}: ${name}`}
    >
      <span aria-hidden>
        Case {index + 1} - {total}
      </span>
    </button>
  );
}
