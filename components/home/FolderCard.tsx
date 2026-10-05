import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/db";
import { formatType } from "@/lib/format";
import FolderTab from "@/components/home/FolderTab";

/**
 * One project as a paper folder: a tab above the top edge, a case row, then a
 * two-column body of thumbnail and text. Odd indexes flip the columns.
 *
 * `--i` and `--n` drive the stagger and the tab geometry; both come from the
 * server so the count is never hardcoded. `zIndex` makes later cards paint
 * over earlier ones. See docs/folder-stack-mechanics.md.
 */
export default function FolderCard({
  project,
  index,
  total,
  eager = false,
}: {
  project: Project;
  index: number;
  total: number;
  eager?: boolean;
}) {
  const tags = project.types.map(formatType).join(", ");
  const blurb = project.tldr || project.description;

  return (
    <article
      className={`folder${index % 2 === 1 ? " flip" : ""}`}
      style={
        {
          "--i": index,
          "--n": total,
          zIndex: index + 1,
        } as React.CSSProperties
      }
    >
      <FolderTab index={index} total={total} name={project.name} />

      <div className="case-row">
        <div className="case-tail">
          <span className="tags">{tags}</span>
          {project.year != null && <span className="year">{project.year}</span>}
        </div>
      </div>

      <div className="proj-body">
        <div className="proj-text">
          <h2 className="proj-name">{project.name}</h2>
          <p className="proj-desc">{blurb}</p>
          <Link className="btn" href={`/projects/${project.slug}`}>
            View case
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sr-only">: {project.name}</span>
          </Link>
        </div>

        <div className="proj-visual">
          {project.cover_image_url ? (
            <div className="proj-thumb">
              <Image
                src={project.cover_image_url}
                alt=""
                fill
                priority={eager}
                sizes="(max-width: 880px) 100vw, min(60vw, 725px)"
              />
            </div>
          ) : (
            <div className="proj-thumb is-empty">
              <span>Picture /</span>
              <span>Thumbnail</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
