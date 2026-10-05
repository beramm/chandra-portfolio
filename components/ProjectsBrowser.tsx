"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Project } from "@/lib/db";
import { formatType } from "@/lib/format";
import ProjectCard from "@/components/ProjectCard";
import ProjectFilters from "@/components/ProjectFilters";
import RevealItem from "@/components/home/RevealItem";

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
          (!type || p.types.includes(type)) &&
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
        <div className="px-filters">
          <ProjectFilters
            types={types}
            techs={techs}
            activeType={type}
            activeTech={tech}
            onChange={apply}
          />
          {activeFilters && (
            <p className="px-summary">
              <span>
                Showing {filtered.length} of {projects.length}, filtered by{" "}
                {activeFilters}.
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => apply({})}
              >
                Clear filters
              </button>
            </p>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="px-empty">
          <p>
            {activeFilters
              ? "No projects match these filters."
              : "No projects yet."}
          </p>
          {activeFilters && (
            <button type="button" className="btn" onClick={() => apply({})}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="px-grid">
          {filtered.map((p, i) => (
            <RevealItem
              key={p.id}
              className="px-card-wrap"
              delay={Math.min(i * 0.06, 0.3)}
            >
              <ProjectCard project={p} eager={i < 3} />
            </RevealItem>
          ))}
        </ul>
      )}
    </>
  );
}
