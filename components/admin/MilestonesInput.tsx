"use client";

import type { Milestone } from "@/lib/db";

type Props = {
  value: Milestone[];
  onChange: (next: Milestone[]) => void;
};

const EMPTY: Milestone = { title: "", problem: "", approach: "", result: "" };

const inputClass =
  "mt-1 w-full rounded border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

/** Repeatable Problem/Approach/Result editor. Array order is display order. */
export default function MilestonesInput({ value, onChange }: Props) {
  function update(i: number, patch: Partial<Milestone>) {
    onChange(value.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  }

  function remove(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="mt-2 space-y-4">
      {value.map((m, i) => (
        <div
          key={i}
          className="rounded border border-border bg-muted/20 p-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Step {i + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={`Move step ${i + 1} up`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                aria-label={`Move step ${i + 1} down`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove step ${i + 1}`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-red-500 hover:text-red-500"
              >
                Remove
              </button>
            </div>
          </div>

          <label className="block text-xs text-muted-foreground">
            Title *
            <input
              value={m.title}
              onChange={(e) => update(i, { title: e.target.value })}
              placeholder="Cold start blocked the first token"
              className={inputClass}
            />
          </label>

          <label className="block text-xs text-muted-foreground">
            Problem
            <textarea
              rows={2}
              value={m.problem}
              onChange={(e) => update(i, { problem: e.target.value })}
              placeholder="What was broken or slow, and why it mattered."
              className={inputClass}
            />
          </label>

          <label className="block text-xs text-muted-foreground">
            Approach
            <textarea
              rows={2}
              value={m.approach}
              onChange={(e) => update(i, { approach: e.target.value })}
              placeholder="What you actually did about it."
              className={inputClass}
            />
          </label>

          <label className="block text-xs text-muted-foreground">
            Result
            <input
              value={m.result}
              onChange={(e) => update(i, { result: e.target.value })}
              placeholder="20–30s → <1s first token"
              className={inputClass}
            />
          </label>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...value, { ...EMPTY }])}
        className="rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
      >
        + Add step
      </button>
    </div>
  );
}
