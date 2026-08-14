"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { Milestone } from "@/lib/db";

/**
 * Ordered problem-solving log.
 *
 * Two layouts, one markup: below lg it's a numbered vertical rail; at lg and
 * up the step list pins to the left while the detail scrolls beside it, so the
 * reader always sees where they are in the sequence. Hierarchy is deliberate —
 * the outcome is the loudest element in each entry, the problem the quietest.
 * Springs are critically damped: nothing here is momentum-driven, so overshoot
 * would just be decoration.
 */
export default function ProjectTimeline({
  milestones,
}: {
  milestones: Milestone[];
}) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const entriesRef = useRef<(HTMLLIElement | null)[]>([]);

  // Drives the pinned step list: the active entry is the last one whose top
  // edge has passed the reading line. Position, not intersectionRatio —
  // ratio is normalised by target height, so a short entry outscores a tall
  // one occupying the same band and the highlight runs ahead of the reader.
  useEffect(() => {
    const readingLine = () => window.innerHeight * 0.3;

    const sync = () => {
      const nodes = entriesRef.current.filter(Boolean) as HTMLLIElement[];
      if (nodes.length === 0) return;

      const line = readingLine();
      let next = 0;
      nodes.forEach((node, i) => {
        if (node.getBoundingClientRect().top <= line) next = i;
      });
      setActive(next);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [milestones.length]);

  if (milestones.length === 0) return null;

  const spring = { type: "spring" as const, bounce: 0, duration: 0.4 };

  // Micro-labels: at this text length, unlabelled paragraphs read as one wall.
  // Colour is passed per-use, never appended — two colour utilities on one
  // element resolve by stylesheet order, not by class-string order.
  const labelBase = "font-mono text-[0.625rem] uppercase tracking-[0.18em]";

  // One shared measure. The description block above uses the same token, so
  // the two read at the same rhythm by construction rather than by coincidence.
  const measure = "max-w-[68ch]";

  const item: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: reduced ? { duration: 0.2 } : spring,
    },
  };

  const rail: Variants = {
    hidden: { scaleY: reduced ? 1 : 0 },
    show: {
      scaleY: 1,
      transition: reduced ? { duration: 0 } : { duration: 0.5, delay: 0.1 },
    },
  };

  const stepId = (i: number) => `step-${i + 1}`;

  return (
    // Three columns at lg: the middle one is the same 48rem reading column the
    // rest of the page uses, so every left edge lines up. The pinned index
    // lives in the left gutter rather than displacing the content.
    <section
      aria-labelledby="timeline-heading"
      className="lg:grid lg:grid-cols-[1fr_minmax(0,48rem)_1fr] lg:gap-x-6"
    >
      <motion.header
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        variants={item}
        className="mx-auto max-w-3xl lg:col-start-2 lg:row-start-1 lg:mx-0"
      >
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Process
        </p>
        <h2
          id="timeline-heading"
          className="mt-2 font-heading text-2xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-3xl"
        >
          How I solved it
        </h2>
        <p className={`mt-2 text-sm text-muted-foreground ${measure}`}>
          The problems that actually took work, in the order I hit them.
        </p>
      </motion.header>

      {/* Pinned index. Hidden below lg, where the inline rail does this job. */}
      <nav
        aria-label="Timeline steps"
        className="hidden w-full max-w-[11rem] lg:sticky lg:top-24 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:block lg:self-start lg:justify-self-end"
      >
        <ol className="relative border-l border-border">
          {milestones.map((m, i) => {
            const on = i === active;
            return (
              <li key={`nav-${i}`} className="relative">
                {/* Shared-layout marker: slides between steps instead of
                    cutting, so the highlight reads as one object moving. */}
                {on && (
                  <motion.span
                    aria-hidden
                    layoutId="timeline-marker"
                    transition={reduced ? { duration: 0 } : spring}
                    className="absolute -left-px top-0 h-full w-0.5 bg-accent"
                  />
                )}
                <a
                  href={`#${stepId(i)}`}
                  aria-current={on ? "step" : undefined}
                  className={`flex gap-3 py-2.5 pl-4 text-sm transition-colors duration-200 active:opacity-60 ${
                    on
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      on ? "text-accent" : "text-muted-foreground"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="leading-snug">{m.title}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <ol className="mx-auto mt-10 max-w-3xl lg:col-start-2 lg:row-start-2 lg:mx-0">
        {milestones.map((m, i) => {
          const last = i === milestones.length - 1;

          return (
            <motion.li
              key={`${i}-${m.title}`}
              id={stepId(i)}
              ref={(el) => {
                entriesRef.current[i] = el;
              }}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-64px" }}
              variants={item}
              className={`relative grid scroll-mt-24 grid-cols-[2rem_1fr] gap-x-4 sm:gap-x-6 lg:grid-cols-1 ${
                last ? "" : "pb-10 lg:pb-14"
              }`}
            >
              {/*
                  Connector is anchored to the <li>, not the column: bottom-0 is
                  the li's padding edge, which is exactly the next li's top edge,
                  so the line meets the next node with no gap to tune.
                */}
              {!last && (
                <motion.span
                  aria-hidden
                  variants={rail}
                  style={{ originY: 0 }}
                  className="absolute bottom-0 left-4 top-8 w-px -translate-x-1/2 bg-gradient-to-b from-accent/40 to-border lg:hidden"
                />
              )}

              {/* Decorative: the <ol> already conveys position, and the
                  numeral would otherwise be read out before every heading. */}
              <span
                aria-hidden
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background font-mono text-xs tabular-nums text-accent lg:hidden"
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 pt-0.5 lg:pt-0">
                <h3 className="font-heading text-lg font-semibold leading-snug tracking-[-0.01em] sm:text-xl">
                  {m.title}
                </h3>

                {m.problem && (
                  <div className="mt-4">
                    <p className={`${labelBase} text-muted-foreground`}>
                      Problem
                    </p>
                    <p
                      className={`mt-1.5 text-[0.9375rem] leading-relaxed text-muted-foreground ${measure}`}
                    >
                      {m.problem}
                    </p>
                  </div>
                )}

                {m.approach && (
                  <div className="mt-4">
                    <p className={`${labelBase} text-muted-foreground`}>
                      Approach
                    </p>
                    <p
                      className={`mt-1.5 text-[0.9375rem] leading-relaxed text-foreground/90 ${measure}`}
                    >
                      {m.approach}
                    </p>
                  </div>
                )}

                {/* The outcome is the point of the entry, so it gets its own
                    surface, a heavier fill in dark (6% of accent is invisible
                    on near-black), and a size step above body copy. */}
                {m.result && (
                  <div
                    className={`mt-6 border-l-2 border-accent bg-accent/[0.07] py-3.5 pl-4 pr-4 dark:bg-accent/[0.14] ${measure}`}
                  >
                    <p className={`${labelBase} text-accent`}>Result</p>
                    <p className="mt-2 text-base font-medium leading-relaxed tabular-nums text-foreground">
                      {m.result}
                    </p>
                  </div>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
