"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

/** Covers fractional scroll positions and browser zoom rounding at page end. */
const EDGE_TOLERANCE_PX = 2;
/** Overscroll distance required after the footer edge arms the interaction. */
const PULL_DISTANCE = 420;
/** Prevent one unusually large input event from completing the interaction. */
const MAX_STEP = 70;
/** Ignore tiny upward layout shifts when deciding whether to disarm. */
const GIVE_BACK_PX = 6;
const RESET_DURATION_MS = 280;
/** Prevent momentum from the previous project from chaining into this one. */
const ROUTE_INPUT_IDLE_MS = 180;
/** Require a quiet gap at the page edge before overscroll can navigate. */
const PULL_ARM_DELAY_MS = 240;
/** A click immediately following a scroll is usually the tail of that gesture. */
const CLICK_AFTER_SCROLL_GUARD_MS = 500;
const LINE_HEIGHT_PX = 16;
const LIQUID_VIEWBOX_WIDTH = 1000;

function liquidFillPath(progress: number) {
  const x = Math.max(
    0,
    Math.min(LIQUID_VIEWBOX_WIDTH, progress * LIQUID_VIEWBOX_WIDTH)
  );

  // One continuous shoreline, rather than a rectangle with a decorative blob
  // attached to it. The alternating lobes and inlets stay visible when the
  // card is enlarged by the wide-screen `zoom` rules.
  return [
    // Bleed past the left side so the shoreline's positive X animation cannot
    // uncover a white seam inside the card's rounded edge.
    "M -40 -12",
    `H ${x + 14}`,
    `C ${x + 42} 2 ${x - 10} 17 ${x + 12} 31`,
    `C ${x + 38} 44 ${x - 27} 55 ${x + 5} 66`,
    `C ${x + 34} 78 ${x + 26} 91 ${x - 8} 98`,
    `C ${x - 24} 105 ${x - 3} 111 ${x + 16} 112`,
    "H -40 Z",
  ].join(" ");
}

function wheelDeltaInPixels(event: WheelEvent) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    return event.deltaY * LINE_HEIGHT_PX;
  }
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    return event.deltaY * window.innerHeight;
  }
  return event.deltaY;
}

/**
 * Onward navigation gesture armed by reaching the bottom edge of the page.
 *
 * Four of the five studio case studies the research looked at end on a named
 * next project, and the flaw the dev portfolios have is the dead end. This is
 * that ending. A visitor must finish ordinary page scrolling, pause, then make
 * a fresh pull beyond the edge before navigation can happen.
 *
 * The keyboard path, the screen reader path and a plain click all work without
 * the gesture. The document edge arms the interaction, while normalized wheel
 * or touch movement after the quiet gap advances the visible fill.
 *
 * Mount this keyed on the slug. The card can otherwise outlive a navigation
 * (same component, same slot in the tree, new project), and the refs below do
 * not reset on their own.
 */
export default function NextProjectScroll({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [armed, setArmed] = useState(false);
  const [canPull, setCanPull] = useState(false);
  const [resetting, setResetting] = useState(false);

  const pulled = useRef(0);
  const visibleProgress = useRef(0);
  const edgeReached = useRef(false);
  const pullReady = useRef(false);
  const navigated = useRef(false);
  const lastMovementAt = useRef(-Infinity);
  const href = `/projects/${slug}`;

  useEffect(() => {
    let resetFrame: number | null = null;
    let pullReadyTimer: number | null = null;
    let inputReady = false;
    let inputTimer = window.setTimeout(() => {
      inputReady = true;
    }, ROUTE_INPUT_IDLE_MS);

    const holdInputUntilQuiet = () => {
      inputReady = false;
      window.clearTimeout(inputTimer);
      inputTimer = window.setTimeout(() => {
        inputReady = true;
      }, ROUTE_INPUT_IDLE_MS);
    };

    const cancelResetAnimation = () => {
      if (resetFrame !== null) cancelAnimationFrame(resetFrame);
      resetFrame = null;
      setResetting(false);
    };

    const atBottom = () =>
      document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY <=
      EDGE_TOLERANCE_PX;

    const holdPullUntilQuiet = () => {
      pullReady.current = false;
      setCanPull(false);
      if (pullReadyTimer !== null) window.clearTimeout(pullReadyTimer);
      pullReadyTimer = window.setTimeout(() => {
        pullReadyTimer = null;
        if (!edgeReached.current) return;
        pullReady.current = true;
        setCanPull(true);
      }, PULL_ARM_DELAY_MS);
    };

    const arm = () => {
      if (edgeReached.current) return;
      edgeReached.current = true;
      setArmed(true);
      holdPullUntilQuiet();
    };

    const reset = () => {
      edgeReached.current = false;
      pullReady.current = false;
      setCanPull(false);
      if (pullReadyTimer !== null) {
        window.clearTimeout(pullReadyTimer);
        pullReadyTimer = null;
      }
      if (resetFrame !== null) return;

      const from = visibleProgress.current;
      if (from <= 0) {
        setArmed(false);
        return;
      }

      pulled.current = 0;
      setResetting(true);
      const startedAt = performance.now();

      const drain = (now: number) => {
        const elapsed = Math.min(1, (now - startedAt) / RESET_DURATION_MS);
        const next = from * Math.pow(1 - elapsed, 3);
        visibleProgress.current = next;
        setProgress(next);

        if (elapsed < 1) {
          resetFrame = requestAnimationFrame(drain);
        } else {
          resetFrame = null;
          setResetting(false);
          setArmed(false);
        }
      };

      resetFrame = requestAnimationFrame(drain);
    };

    const advance = (delta: number) => {
      if (delta <= 0 || navigated.current) return;
      if (!edgeReached.current) {
        if (!atBottom()) return;
        arm();
        return;
      }
      if (!pullReady.current) {
        // Momentum from the gesture that reached the footer must settle. Only a
        // later wheel movement or a new touch gesture can start the pull.
        holdPullUntilQuiet();
        return;
      }
      if (resetFrame !== null) {
        cancelResetAnimation();
        pulled.current = visibleProgress.current * PULL_DISTANCE;
      }

      const nextPulled = Math.min(
        PULL_DISTANCE,
        pulled.current + Math.min(delta, MAX_STEP)
      );
      pulled.current = nextPulled;
      visibleProgress.current = pulled.current / PULL_DISTANCE;
      setProgress(visibleProgress.current);

      if (nextPulled >= PULL_DISTANCE) {
        navigated.current = true;
        router.push(href);
      }
    };

    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastScrollY) lastMovementAt.current = performance.now();
      if (y < lastScrollY - GIVE_BACK_PX) {
        reset();
      } else if (y > lastScrollY && atBottom()) {
        // Reaching the footer edge only arms the control. The quiet-gap timer
        // keeps momentum from this same gesture from counting toward navigation.
        arm();
      }
      lastScrollY = y;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY !== 0) lastMovementAt.current = performance.now();
      if (!inputReady) {
        // Momentum events can continue after router.push. The new project must
        // wait for one quiet gap before it can accept a new pull gesture.
        holdInputUntilQuiet();
        return;
      }
      advance(wheelDeltaInPixels(event));
    };

    let lastTouchY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      lastTouchY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY;
      if (y === undefined || lastTouchY === null) return;
      const delta = lastTouchY - y;
      lastTouchY = y;
      if (delta !== 0) lastMovementAt.current = performance.now();
      if (!inputReady) {
        holdInputUntilQuiet();
        return;
      }
      advance(delta);
    };
    const onTouchEnd = () => {
      lastTouchY = null;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      if (resetFrame !== null) cancelAnimationFrame(resetFrame);
      if (pullReadyTimer !== null) window.clearTimeout(pullReadyTimer);
      window.clearTimeout(inputTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [href, router]);

  const ready = progress >= 0.999;
  const hint = ready
    ? "Opening next project"
    : armed && !canPull
      ? "Pause, then pull again"
      : armed
        ? "Pull to open"
        : "Pull or click to continue";

  const copy = (
    <>
      <span className="pd-onward-text">
        <span className="pd-onward-label">Next project</span>
        <span className="pd-onward-name">{name}</span>
      </span>

      <span className="pd-onward-cue" aria-hidden>
        <span className="pd-onward-track">
          <span className="pd-onward-bar" />
        </span>
        <span className="pd-onward-hint">{hint}</span>
      </span>
    </>
  );

  const openNextProject = (event: MouseEvent<HTMLAnchorElement>) => {
    // Touch scrolling can end over a large link and some browsers synthesize a
    // click from that same gesture. Keyboard activation has detail 0 and stays
    // available; pointer activation must be a distinct action after scrolling.
    if (
      event.detail !== 0 &&
      performance.now() - lastMovementAt.current < CLICK_AFTER_SCROLL_GUARD_MS
    ) {
      event.preventDefault();
    }
  };

  return (
    <Link
      className="pd-onward"
      href={href}
      onClick={openNextProject}
      data-armed={progress > 0.015 || resetting ? "" : undefined}
      style={
        {
          "--pull": progress,
          "--pull-percent": `${progress * 100}%`,
        } as React.CSSProperties
      }
    >
      <svg
        className="pd-onward-liquid"
        viewBox={`0 0 ${LIQUID_VIEWBOX_WIDTH} 100`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className="pd-onward-liquid-shape pd-onward-liquid-shape-a"
          d={liquidFillPath(progress)}
        />
        <path
          className="pd-onward-liquid-shape pd-onward-liquid-shape-b"
          d={liquidFillPath(progress)}
        />
        {progress > 0.025 && progress < 0.96 ? (
          <>
            <ellipse
              className="pd-onward-liquid-bubble pd-onward-liquid-bubble-a"
              cx={progress * LIQUID_VIEWBOX_WIDTH + 42}
              cy="43"
              rx="8"
              ry="10"
            />
            <ellipse
              className="pd-onward-liquid-bubble pd-onward-liquid-bubble-b"
              cx={progress * LIQUID_VIEWBOX_WIDTH + 29}
              cy="76"
              rx="5"
              ry="6"
            />
          </>
        ) : null}
      </svg>

      <span className="pd-onward-copy">{copy}</span>
      <span className="pd-onward-copy pd-onward-copy-inverse" aria-hidden>
        {copy}
      </span>
    </Link>
  );
}
