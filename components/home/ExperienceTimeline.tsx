import Image from "next/image";
import RevealItem from "@/components/home/RevealItem";
import { timeline, type TimelineEntry } from "@/content/home";

/**
 * Career table, newest first.
 *
 * This used to be the dashed `.flow` spine with three or four bullets per row,
 * which put roughly fifteen lines of prose on the homepage and buried the shape
 * of the career under them. The bullets live on /about now; here each role is
 * one scannable row, so the columns line up and the eye reads down a column
 * instead of across a paragraph.
 *
 * The header row is decorative on narrow viewports (the row collapses and the
 * columns stop existing), so it is hidden there rather than restacked.
 */

function CareerRow({ entry, delay }: { entry: TimelineEntry; delay: number }) {
  return (
    <RevealItem className="career-row" delay={delay}>
      <a
        className="career-mark"
        href={entry.orgUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`Visit ${entry.org}'s official website`}
      >
        <Image
          src={entry.logo}
          alt={entry.logoAlt}
          width={72}
          height={52}
          sizes="52px"
        />
      </a>
      <div className="career-role">
        <h3>{entry.title}</h3>
        <p className="career-org">
          <a href={entry.orgUrl} target="_blank" rel="noreferrer">
            {entry.org}
          </a>
          {entry.orgNote ? (
            <span className="career-org-note"> ({entry.orgNote})</span>
          ) : null}
        </p>
      </div>
      {/* display: contents on wide viewports, so these are the grid's own
          columns; a real block once the row folds. */}
      <div className="career-meta">
        <span className="career-years">{entry.period}</span>
        <span className="career-focus">{entry.focus}</span>
        <span className="career-location">{entry.location}</span>
      </div>
    </RevealItem>
  );
}

export default function ExperienceTimeline() {
  return (
    <section className="experience">
      <div className="sec-head">
        <h2>My experience so far.</h2>
      </div>

      <div className="career">
        <div className="career-head" aria-hidden>
          {/* No empty spacer cell for the monogram column: the first label
              spans it instead (app/home.css), so it starts at the gutter and
              sits above the monogram rather than indented past it. */}
          <span>Position and company</span>
          <span>Years</span>
          <span>Focus</span>
          <span>Location</span>
        </div>

        <ol className="career-list">
          {timeline.map((entry, i) => (
            <CareerRow
              key={`${entry.org}-${entry.period}`}
              entry={entry}
              // the cap keeps the last row from lagging if entries are added
              delay={Math.min(i * 0.06, 0.3)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
