import type { Metadata } from "next";
import "../about.css";
import Reveal from "@/components/motion/Reveal";
import RevealItem from "@/components/home/RevealItem";
import {
  bio,
  education,
  experience,
  highlights,
  skillGroups,
} from "@/content/about";

export const metadata: Metadata = {
  title: "About",
  description:
    "AI Engineer from Bali, Indonesia. LLM systems, deep learning, and full-stack development.",
};

/** One row of the shared flow spine. Experience and Education render the same
 *  shape of data, so they render through the same component. */
function FlowRow({
  index,
  count,
  period,
  title,
  org,
  points,
  delay = 0,
}: {
  index: number;
  count: number;
  period: string;
  title: string;
  org: string;
  points: string[];
  delay?: number;
}) {
  return (
    <RevealItem className="flow-item" delay={delay}>
      {/* Decorative: the <ol> already conveys position. */}
      <span className="flow-dot" aria-hidden>
        {String(count - index).padStart(2, "0")}
      </span>
      <div>
        <div className="flow-body">
          <div className="flow-role">
            <h3>{title}</h3>
            <span className="flow-org">{org}</span>
          </div>
          <span className="flow-period">{period}</span>
        </div>
        <ul className="flow-points">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </RevealItem>
  );
}

export default function AboutPage() {
  return (
    <>
      <header className="about-head">
        <Reveal className="about-reveal">
          <span className="sec-eyebrow">Denpasar, Bali / AI Engineer</span>
          <h1>About</h1>
          <div className="about-bio">
            {bio.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </Reveal>
      </header>

      <hr className="rule" />

      <section className="about-sec" aria-labelledby="about-experience">
        <Reveal className="about-reveal">
          <div className="sec-head">
            <h2 id="about-experience">Experience</h2>
          </div>
        </Reveal>
        <ol className="flow">
          {experience.map((e, i) => (
            <FlowRow
              key={e.org + e.period}
              index={i}
              count={experience.length}
              period={e.period}
              title={e.title}
              org={e.org}
              points={e.points}
              delay={Math.min(i * 0.06, 0.3)}
            />
          ))}
        </ol>
      </section>

      <hr className="rule" />

      {/* Education used to be the only card on the page and read as an orphan.
          It is the same kind of record as an Experience row, so it renders on
          the same spine rather than in a box of its own. */}
      <section className="about-sec" aria-labelledby="about-education">
        <Reveal className="about-reveal">
          <div className="sec-head">
            <h2 id="about-education">Education</h2>
          </div>
        </Reveal>
        <ol className="flow">
          <FlowRow
            index={0}
            count={1}
            period={education.period}
            title={education.title}
            org={education.org}
            points={education.points}
          />
        </ol>
      </section>

      <hr className="rule" />

      <section className="about-sec" aria-labelledby="about-highlights">
        <Reveal className="about-reveal">
          <div className="sec-head">
            <h2 id="about-highlights">Highlights</h2>
          </div>
          <ol className="about-highlights">
            {highlights.map((h, i) => (
              <li key={h} className="about-highlight">
                <span className="about-highlight-index" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p>{h}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <hr className="rule" />

      <section className="about-sec" aria-labelledby="about-skills">
        <Reveal className="about-reveal">
          <div className="sec-head">
            <h2 id="about-skills">Skills</h2>
          </div>
          <div className="about-skills">
            {skillGroups.map((g) => (
              <div key={g.label}>
                <h3 className="about-skill-label">{g.label}</h3>
                <ul className="about-skill-list">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <div className="paper-fade">
        <hr className="rule" />
      </div>
    </>
  );
}
