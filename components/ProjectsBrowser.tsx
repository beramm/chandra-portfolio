"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Project } from "@/lib/db";
import { formatType } from "@/lib/format";
import ProjectCard from "@/components/ProjectCard";
import ProjectFilters from "@/components/ProjectFilters";
import Reveal from "@/components/motion/Reveal";

type Props = {
  projects: Project[];
  types: string[];
  techs: string[];
};

/**
 * Filters the full project list in the browser. Picking a filter only rewrites
 * the URL (no navigation), so results swap instantly instead of waiting on a
 * server round-trip + DB query per click.
 */
export default function ProjectsBrowser({ projects, types, techs }: Props) {
  const params = useSearchParams();
  const [type, setType] = useState<string | undefined>(
    params.get("type") ?? undefined,
  );
  const [tech, setTech] = useState<string | undefined>(
    params.get("tech") ?? undefined,
  );

  function apply(next: { type?: string; tech?: string }) {
    setType(next.type);
    setTech(next.tech);

    const q = new URLSearchParams();
    if (next.type) q.set("type", next.type);
    if (next.tech) q.set("tech", next.tech);
    const s = q.toString();
    window.history.replaceState(null, "", s ? `/projects?${s}` : "/projects");
  }

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (!type || p.type === type) &&
          (!tech || p.tech_stack.includes(tech)),
      ),
    [projects, type, tech],
  );

  const activeFilters = [
    type && `type "${formatType(type)}"`,
    tech && `tech "${tech}"`,
  ]
    .filter(Boolean)
    .join(" and ");

  return (
    <>
      {(types.length > 0 || techs.length > 0) && (
        <Reveal delay={0.05}>
          <div className="mt-8">
            <ProjectFilters
              types={types}
              techs={techs}
              activeType={type}
              activeTech={tech}
              onChange={apply}
            />
          </div>
        </Reveal>
      )}

      {filtered.length === 0 ? (
        <Reveal delay={0.1}>
          <p className="mt-10 text-sm text-muted-foreground">
            {activeFilters
              ? `No projects match ${activeFilters}.`
              : "No projects yet."}
          </p>
        </Reveal>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 5) * 0.08}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
