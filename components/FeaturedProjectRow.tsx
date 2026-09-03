import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/db";

/**
 * One featured project as a full-width row: a large cover on one side, the
 * name / tech / TLDR / CTA column on the other. Rows alternate sides down the
 * page (`flip`); on mobile every row stacks cover-then-text.
 */
export default function FeaturedProjectRow({
  project,
  flip = false,
  eager = false,
}: {
  project: Project;
  flip?: boolean;
  eager?: boolean;
}) {
  return (
    <article className="grid items-center gap-6 md:grid-cols-12 md:gap-10">
      <Link
        href={`/projects/${project.slug}`}
        aria-hidden
        tabIndex={-1}
        className={`group relative block aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted md:col-span-7 ${
          flip ? "md:order-2" : ""
        }`}
      >
        {project.cover_image_url ? (
          <Image
            src={project.cover_image_url}
            alt=""
            fill
            priority={eager}
            sizes="(max-width: 768px) 100vw, 58vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-heading text-5xl text-muted-foreground">
            {project.name.charAt(0).toUpperCase()}
          </span>
        )}
      </Link>

      <div className={`md:col-span-5 ${flip ? "md:order-1" : ""}`}>
        <h3 className="font-heading text-2xl font-semibold">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors hover:text-accent"
          >
            {project.name}
          </Link>
        </h3>

        {project.tech_stack.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 6).map((t) => (
              <li
                key={t}
                className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
              >
                {t}
              </li>
            ))}
            {project.tech_stack.length > 6 && (
              <li className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                +{project.tech_stack.length - 6}
              </li>
            )}
          </ul>
        )}

        <p className="mt-4 line-clamp-4 leading-relaxed text-foreground/90">
          {project.tldr || project.description}
        </p>

        <Link
          href={`/projects/${project.slug}`}
          className="mt-5 inline-block rounded bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          See the project →
        </Link>
      </div>
    </article>
  );
}
