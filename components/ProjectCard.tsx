import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/db";

/** Tech entries shown beside the title before the rest roll into a `+n`.
 *  Two, because the caption is one line and the title takes the rest of it. */
const TECH_CAP = 2;

/**
 * The index card: a plate on the paper, not a boxed tile. No border, no
 * texture, no radius on the card itself; the image floats and the caption does
 * the framing. The only surface is the panel that fades in on hover.
 *
 * The thumbnail keeps `object-fit: contain` inside a 4/3 plate, so a poster
 * that is not exactly 4/3 letterboxes against the page paper rather than
 * against a visible frame, and nothing is ever cropped (design system §6).
 */
export default function ProjectCard({
  project,
  eager = false,
  sizes = "(max-width: 880px) 100vw, 33vw",
  tabbable = true,
}: {
  project: Project;
  eager?: boolean;
  sizes?: string;
  tabbable?: boolean;
}) {
  const shown = project.tech_stack.slice(0, TECH_CAP);
  const extra = project.tech_stack.length - shown.length;
  const tech = extra > 0 ? [...shown, `+${extra}`].join(", ") : shown.join(", ");

  return (
    // one link per card, so focus lands once
    <Link
      href={`/projects/${project.slug}`}
      draggable={false}
      tabIndex={tabbable ? undefined : -1}
      className="px-card"
    >
      <div className={`px-thumb${project.cover_image_url ? "" : " is-empty"}`}>
        {project.cover_image_url ? (
          <Image
            src={project.cover_image_url}
            alt=""
            fill
            priority={eager}
            draggable={false}
            sizes={sizes}
          />
        ) : (
          <>
            <span>Picture /</span>
            <span>Thumbnail</span>
          </>
        )}
      </div>

      <div className="px-meta">
        <span className="px-title-wrap">
          <h2 className="px-title">{project.name}</h2>
          {/* the card has no border and no button, so this is its affordance */}
          <svg
            className="px-arrow"
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
          >
            <path
              d="M3 8h10M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        {tech && <span className="px-tags">{tech}</span>}
      </div>

      <p className="px-blurb">{project.description}</p>
    </Link>
  );
}
