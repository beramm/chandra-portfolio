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

  // Drives the pinned step list. Band sits in the upper third of the viewport,
  // so the highlight changes as an entry reaches reading position.
  useEffect(() => {
    const nodes = entriesRef.current.filter(Boolean) as HTMLLIElement[];
    if (nodes.length === 0) return;

    const seen = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (records) => {
        for (const r of records) seen.set(r.target, r.intersectionRatio);
        let best = 0;
        let bestRatio = -1;
        nodes.forEach((node, i) => {
          const ratio = seen.get(node) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = i;
          }
        });
        if (bestRatio > 0) setActive(best);
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [milestones.length]);

  if (milestones.length === 0) return null;

  const spring = { type: "spring" as const, bounce: 0, duration: 0.4 };

  // Micro-labels: at this text length, unlabelled paragraphs read as one wall.
  const labelClass =
    "font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground";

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
        <p className="mt-2 text-sm text-muted-foreground">
          The problems that actually took work, in the order I hit them.
        </p>
      </motion.header>

      {/* Pinned index. Hidden below lg, where the inline rail does this job. */}
      <nav
        aria-label="Timeline steps"
        className="hidden w-full max-w-[11rem] lg:sticky lg:top-24 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:block lg:self-start lg:justify-self-end"
      >
        <ol className="border-l border-border">
          {milestones.map((m, i) => {
            const on = i === active;
            return (
              <li key={`nav-${i}`}>
                <a
                  href={`#${stepId(i)}`}
                  aria-current={on ? "step" : undefined}
                  className={`-ml-px flex gap-3 border-l-2 py-2.5 pl-4 text-sm transition-colors duration-200 ${
                    on
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      on ? "text-accent" : "text-muted-foreground/70"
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

              <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background font-mono text-xs tabular-nums text-accent lg:hidden">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 pt-0.5 lg:pt-0">
                <h3 className="font-heading text-lg font-semibold leading-snug tracking-[-0.01em] sm:text-xl">
                  <span className="mr-2 hidden font-mono text-xs tabular-nums text-accent lg:inline">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {m.title}
                </h3>

                {m.problem && (
                  <div className="mt-4">
                    <p className={labelClass}>Problem</p>
                    <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                      {m.problem}
                    </p>
                  </div>
                )}

                {m.approach && (
                  <div className="mt-4">
                    <p className={labelClass}>Approach</p>
                    <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-foreground/90">
                      {m.approach}
                    </p>
                  </div>
                )}

                {m.result && (
                  <div className="mt-5 border-l-2 border-accent bg-accent/[0.06] py-3 pl-4 pr-4">
                    <p className={`${labelClass} text-accent`}>Result</p>
                    <p className="mt-1.5 text-[0.9375rem] font-medium leading-relaxed tabular-nums text-foreground">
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
