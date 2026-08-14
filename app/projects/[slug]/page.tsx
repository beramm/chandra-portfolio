import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/db";
import { formatType } from "@/lib/format";
import Reveal from "@/components/motion/Reveal";
import ImageCarousel from "@/components/ImageCarousel";
import ProjectTimeline from "@/components/ProjectTimeline";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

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

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const images = Array.from(
    new Set(
      [project.cover_image_url, ...project.gallery_images].filter(Boolean),
    ),
  );

  const created = new Date(project.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

  return (
    // Wider than the reading column so the timeline can pin its step list in
    // the left gutter; every block still shares one centred 3xl text column.
    <main className="mx-auto w-full max-w-6xl px-4 py-16">
      <Reveal className="mx-auto max-w-3xl">
        <Link
          href="/projects"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← All projects
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {project.name}
          </h1>
          <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
            {formatType(project.type)}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{created}</p>
        {project.tech_stack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.tech_stack.map((t) => (
              <Link
                key={t}
                href={`/projects?tech=${encodeURIComponent(t)}`}
                className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
              >
                {t}
              </Link>
            ))}
          </div>
        )}
      </Reveal>

      {images.length > 0 && (
        <Reveal delay={0.1} className="mx-auto max-w-3xl">
          <div className="mt-8">
            <ImageCarousel images={images} alt={project.name} />
          </div>
        </Reveal>
      )}

      <Reveal delay={0.15} className="mx-auto max-w-3xl">
        {/* Same 68ch measure the timeline uses, so both blocks read at one
            rhythm. Left edges are unaffected — this caps the ragged edge. */}
        <div className="mt-8 max-w-[68ch] whitespace-pre-line leading-relaxed text-foreground/90">
          {project.description}
        </div>
      </Reveal>

      <Reveal delay={0.2} className="mx-auto max-w-3xl">
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={project.github_url}
            target="_blank"
            rel="noreferrer"
            className="rounded bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
          >
            View on GitHub
          </a>
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
              className="rounded border border-border px-5 py-2.5 text-sm transition-colors hover:border-accent"
            >
              Live site ↗
            </a>
          )}
        </div>
      </Reveal>

      {project.milestones.length > 0 && (
        <div className="mt-16 border-t border-border pt-12">
          <ProjectTimeline milestones={project.milestones} />
        </div>
      )}
    </main>
  );
}
