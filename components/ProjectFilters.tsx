"use client";

import { motion } from "framer-motion";
import { formatType } from "@/lib/format";

type Props = {
  types: string[];
  techs: string[];
  activeType?: string;
  activeTech?: string;
  onChange: (next: { type?: string; tech?: string }) => void;
};

export default function ProjectFilters({
  types,
  techs,
  activeType,
  activeTech,
  onChange,
}: Props) {
  const segments = ["", ...types];

  return (
    <div className="px-filter-row">
      {types.length > 0 && (
        <div role="tablist" aria-label="Filter by type" className="px-chips">
          {segments.map((t) => {
            const active = (activeType ?? "") === t;
            return (
              <button
                key={t || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  onChange({ type: t || undefined, tech: activeTech })
                }
                className="px-chip"
              >
                {/* Shared-layout fill: slides between chips instead of cutting.
                    Ink, not accent, per design system §8. */}
                {active && (
                  <motion.span
                    aria-hidden
                    layoutId="type-segment"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    className="px-chip-fill"
                  />
                )}
                <span className="px-chip-label">
                  {t ? formatType(t) : "All"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {techs.length > 0 && (
        <label className="px-tech">
          <span>Tech</span>
          <span className="px-select-wrap">
            <select
              className="px-select"
              value={activeTech ?? ""}
              onChange={(e) =>
                onChange({
                  type: activeType,
                  tech: e.target.value || undefined,
                })
              }
            >
              <option value="">All</option>
              {techs.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="px-select-chevron"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </label>
      )}
    </div>
  );
}
