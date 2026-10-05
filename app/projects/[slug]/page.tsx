import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../../projects.css";
import { getAdjacentProjects, getProjectBySlug } from "@/lib/db";
import { formatType, toParagraphs } from "@/lib/format";
import ProjectSheet from "@/components/ProjectSheet";
import ProjectTimeline from "@/components/ProjectTimeline";
import NextProjectScroll from "@/components/NextProjectScroll";
import InspectableImage from "@/components/InspectableImage";
import {
  DEFAULT_PROJECT_BLOCKS,
  type ProjectBlock,
} from "@/lib/project-blocks";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

function getActionLabel(url: string, kind: "github" | "live") {
  try {
    const destination = new URL(url);
    if (destination.hostname === "testflight.apple.com") return "TestFlight";
    if (destination.hostname.endsWith("apps.apple.com")) return "App Store";
    if (kind === "github") {
      const parts = destination.pathname.split("/").filter(Boolean);
      if (parts[0] === "orgs") return "GitHub organization";
      return parts.length > 1 ? "GitHub repo" : "GitHub profile";
    }
    return "Live site";
  } catch {
    return kind === "github" ? "GitHub" : "Live site";
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.name,
    description: project.description.slice(0, 160),
    openGraph: project.cover_image_url
      ? { images: [{ url: project.cover_image_url }] }
      : undefined,
  };
}

/**
 * One section of the case study: label rail on the left, content on the right.
 *
 * The rail is what earns the sheet's width. At a 1440px viewport the content
 * box is ~1248px, and a single prose column on that leaves roughly 500px of
 * dead paper down the right side, so the heading moves out of the flow and
 * sits beside its content instead of above it. Under 880px the two stack.
 */
function Section({
  id,
  title,
  eyebrow,
  children,
}: {
  id: string;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="pd-section" aria-labelledby={id}>
      <div className="pd-rail">
        <h2 id={id}>{title}</h2>
        {eyebrow && <p className="pd-rail-sub">{eyebrow}</p>}
      </div>
      <div className="pd-section-body">{children}</div>
    </section>
  );
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, adjacent] = await Promise.all([
    getProjectBySlug(slug),
    getAdjacentProjects(slug),
  ]);
  if (!project) notFound();

  const { prev, next } = adjacent;

  // The meta triplet under the title. `role` is blank on most rows, so the
  // separators are built from what actually survives rather than hardcoded.
  const meta = [
    project.types.map(formatType).join(", "),
    project.year ? String(project.year) : "",
    project.role,
  ].filter(Boolean);

  const gallery = project.gallery_images
    .map((src, index) => ({
      src,
      alt:
        project.gallery_image_alts?.[index] ||
        `${project.name} project evidence, image ${index + 1}`,
    }))
    .filter(
      ({ src }) =>
        src &&
        src !== project.cover_image_url &&
        src !== project.architecture_image_url
    );

  const actions = [
    project.live_url
      ? {
          href: project.live_url,
          label: getActionLabel(project.live_url, "live"),
        }
      : null,
    project.github_url
      ? {
          href: project.github_url,
          label: getActionLabel(project.github_url, "github"),
        }
      : null,
  ].filter(
    (action): action is { href: string; label: string } => action !== null
  );

  // Rows created before content_blocks was added keep the composition that
  // made the Rice Disease Classification page the visual reference. After the
  // migration every project owns this ordered list and can change it in admin.
  const contentBlocks: ProjectBlock[] =
    project.content_blocks ?? DEFAULT_PROJECT_BLOCKS;

  /* Every block is optional. Reference blocks also disappear when their source
   * field is empty, so dividers are still drawn only between what survives. */
  const sections: React.ReactNode[] = [];

  contentBlocks.forEach((block, blockIndex) => {
    const sectionId = `pd-block-${blockIndex}`;

    if (block.type === "text") {
      if (!block.body.trim()) return;
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={block.eyebrow}
        >
          <div className="pd-copy">
            {toParagraphs(block.body).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </Section>
      );
      return;
    }

    if (block.type === "image") {
      if (!block.image_url || !block.alt) return;
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={block.eyebrow}
        >
          <figure className="pd-feature-image">
            <InspectableImage
              src={block.image_url}
              alt={block.alt}
              width={1600}
              height={1000}
              sizes="(max-width: 880px) 100vw, 900px"
            />
            {block.caption && <figcaption>{block.caption}</figcaption>}
          </figure>
        </Section>
      );
      return;
    }

    if (block.type === "timeline" && project.milestones.length > 0) {
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={
            block.eyebrow ||
            `${project.milestones.length} ${
              project.milestones.length === 1 ? "step" : "steps"
            }`
          }
        >
          <ProjectTimeline milestones={project.milestones} />
        </Section>
      );
      return;
    }

    if (block.type === "gallery" && gallery.length > 0) {
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={
            block.eyebrow ||
            `${gallery.length} ${gallery.length === 1 ? "image" : "images"}`
          }
        >
          <ul className="pd-shots">
            {gallery.map(({ src, alt }) => (
              <li key={src} className="pd-shot">
                <InspectableImage
                  src={src}
                  alt={alt}
                  width={800}
                  height={600}
                  sizes="(max-width: 880px) 50vw, 320px"
                />
              </li>
            ))}
          </ul>
        </Section>
      );
      return;
    }

    if (block.type === "architecture" && project.architecture_image_url) {
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={block.eyebrow}
        >
          {/* The only thing on the page allowed to scroll sideways: a diagram
              squeezed to the sheet width stops being readable. */}
          <div className="pd-diagram">
            <InspectableImage
              className="pd-diagram-img"
              src={project.architecture_image_url}
              alt={
                project.architecture_image_alt ||
                `Architecture diagram for ${project.name}`
              }
              width={1600}
              height={900}
              sizes="100vw"
            />
          </div>
        </Section>
      );
      return;
    }

    if (block.type === "stack" && project.tech_stack.length > 0) {
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={block.eyebrow}
        >
          <ul className="pd-stack">
            {project.tech_stack.map((technology) => (
              <li key={technology}>
                <Link href={`/projects?tech=${encodeURIComponent(technology)}`}>
                  {technology}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      );
      return;
    }

    if (block.type === "limitations" && project.limitations.length > 0) {
      sections.push(
        <Section
          key={block.id}
          id={sectionId}
          title={block.title}
          eyebrow={block.eyebrow}
        >
          <ul className="pd-limits">
            {project.limitations.map((limitation, index) => (
              <li key={index}>{limitation}</li>
            ))}
          </ul>
        </Section>
      );
    }
  });

  const sheet = (
    <div className="pd-page">
      <div className="pd-top">
        <Link href="/projects" className="pd-back">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
          >
            <path
              d="M13 8H3M7 4L3 8l4 4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to projects
        </Link>

        {(prev || next) && (
          <nav className="pd-pager" aria-label="Other projects">
            {prev && (
              <Link href={`/projects/${prev.slug}`} className="pd-pager-link">
                <span aria-hidden>&larr;</span>
                <span className="pd-pager-name">{prev.name}</span>
              </Link>
            )}
            {prev && next && (
              <span className="pd-pager-sep" aria-hidden>
                /
              </span>
            )}
            {next && (
              <Link href={`/projects/${next.slug}`} className="pd-pager-link">
                <span className="pd-pager-name">{next.name}</span>
                <span aria-hidden>&rarr;</span>
              </Link>
            )}
          </nav>
        )}
      </div>

      <ProjectSheet>
        <div
          className={`sheet-grid${project.cover_image_url ? "" : " has-no-cover"}`}
        >
          <div className="sheet-col">
            <h1 className="sheet-title">{project.name}</h1>

            {meta.length > 0 && (
              <p className="pd-meta">
                {meta.map((item, i) => (
                  <span key={item}>
                    {i > 0 && (
                      <span className="pd-meta-dot" aria-hidden>
                        ·
                      </span>
                    )}
                    {item}
                  </span>
                ))}
              </p>
            )}

            <div className="pd-problem">
              {toParagraphs(project.overview || project.description).map(
                (para, i) => (
                  <p key={i}>{para}</p>
                )
              )}
            </div>

            {actions.length > 0 && (
              <div className="sheet-actions">
                {actions.map((action, index) => (
                  <a
                    key={action.href}
                    className={index === 0 ? "btn is-primary" : "btn"}
                    href={action.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {action.label}
                    <svg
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
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* One chosen image, not the carousel. The research was unanimous that
              a slide deck is the wrong hero; the rest of the gallery moved to
              its own section below the timeline. */}
          {project.cover_image_url && (
            <div className="sheet-plate">
              <InspectableImage
                src={project.cover_image_url}
                alt={project.cover_image_alt || `${project.name} project cover`}
                width={1600}
                height={1000}
                priority
                sizes="(max-width: 880px) 100vw, 640px"
              />
            </div>
          )}
        </div>

        {project.outcomes.length > 0 && (
          <ul
            className="pd-stats"
            style={
              {
                "--stat-count": Math.min(project.outcomes.length, 3),
              } as React.CSSProperties
            }
          >
            {project.outcomes.slice(0, 3).map((o) => (
              <li key={o.figure + o.caption} className="pd-stat">
                <span className="pd-stat-fig">{o.figure}</span>
                <span className="pd-stat-cap">{o.caption}</span>
              </li>
            ))}
          </ul>
        )}

        {sections.map((section, i) => (
          <div key={i} className="pd-section-wrap">
            <hr className="sheet-rule" />
            {section}
          </div>
        ))}
      </ProjectSheet>
    </div>
  );

  return (
    <>
      {sheet}

      {/* Everything past the sheet sits on the wash that ramps the paper ground
       * out to white, the same ending the homepage has below the folder stack.
       * PaperShell continues that white under the footer.
       *
       * The card comes first and the rule last, so the rule is the footer's
       * separator rather than the card's. The other order put the card on the
       * footer's side of the only horizontal line on the page, and it read as
       * a piece of site chrome instead of the end of this project. Ending the
       * wash on a rule is also what the homepage does. */}
      <div className="paper-fade">
        {next && (
          // Keyed so the gesture state cannot survive a navigation; see the
          // note in the component.
          <NextProjectScroll
            key={next.slug}
            slug={next.slug}
            name={next.name}
          />
        )}
        <hr className="rule" />
      </div>
    </>
  );
}
