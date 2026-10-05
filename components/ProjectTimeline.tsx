import RevealItem from "@/components/home/RevealItem";
import type { Milestone } from "@/lib/db";
import { toParagraphs } from "@/lib/format";

/**
 * Ordered problem-solving log, on the shared `.flow` spine (app/paper.css).
 *
 * This and the experience lists render the same shape of data, so they render
 * through the same CSS: dashed spine, 32px numbered dots, dot tints to accent
 * on row hover and nowhere else. Hierarchy inside a row is deliberate: the
 * result is the loudest element, the problem the quietest.
 *
 * The heading is the page's, not this component's: on the detail page every
 * section's `h2` sits in a shared label rail, so a heading emitted from in here
 * would land inside the rail's content column instead of beside it.
 *
 * Two blocks, side by side: the snag on the left, where it landed on the right.
 * The sheet's content box is ~1248px wide and that pair is the contrast which
 * earns it. `approach` is still on the row in the database and still editable
 * in the admin, but it is not drawn: three blocks per step turned every
 * milestone into a page of its own, and the middle one was always the longest
 * and the least load-bearing. Both blocks are optional, so a milestone carrying
 * only a title renders a heading and nothing else.
 */
export default function ProjectTimeline({
  milestones,
}: {
  milestones: Milestone[];
}) {
  if (milestones.length === 0) return null;

  return (
    <ol className="flow">
      {milestones.map((m, i) => (
        <RevealItem
          className="flow-item"
          key={`${i}-${m.title}`}
          delay={Math.min(i * 0.06, 0.3)}
        >
          {/* Decorative: the <ol> already conveys position, and the numeral
              would otherwise be read out before every heading. */}
          <span className="flow-dot" aria-hidden>
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="pd-step">
            <h3>{m.title}</h3>

            {(m.problem || m.result) && (
              <div className="pd-pair">
                {m.problem && (
                  <div className="pd-block is-problem">
                    <p className="pd-block-label">Problem</p>
                    <div className="pd-block-body">
                      {toParagraphs(m.problem).map((para, k) => (
                        <p key={k}>{para}</p>
                      ))}
                    </div>
                  </div>
                )}

                {m.result && (
                  <div className="pd-block is-outcome">
                    <p className="pd-block-label">Outcome</p>
                    <div className="pd-block-body">
                      {toParagraphs(m.result).map((para, k) => (
                        <p key={k}>{para}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </RevealItem>
      ))}
    </ol>
  );
}
