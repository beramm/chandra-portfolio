"use client";

import type { Outcome } from "@/lib/db";

type Props = {
  value: Outcome[];
  onChange: (next: Outcome[]) => void;
};

const EMPTY: Outcome = { figure: "", caption: "" };

/**
 * Hard cap, matching MAX_OUTCOMES in lib/validate.ts. The strip on the project
 * page is a row of three; the server silently drops a fourth, so the Add button
 * disappears rather than letting someone type an entry that never appears.
 */
const MAX = 3;

const inputClass =
  "mt-1 w-full rounded border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

/**
 * The headline results strip: up to three figure/caption pairs.
 *
 * Deliberately not a number input. "83%", "+8 pts", "40% faster" and "3 weeks"
 * are all valid figures, and half of them stop being enterable the moment the
 * field is typed as numeric.
 */
export default function OutcomesInput({ value, onChange }: Props) {
  function update(i: number, patch: Partial<Outcome>) {
    onChange(value.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));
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
    <div className="mt-2 space-y-3">
      {value.map((o, i) => (
        <div
          key={i}
          className="rounded border border-border bg-muted/20 p-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Result {i + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={`Move result ${i + 1} left`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                aria-label={`Move result ${i + 1} right`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove result ${i + 1}`}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-red-500 hover:text-red-500"
              >
                Remove
              </button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-[140px_1fr]">
            <label className="block text-xs text-muted-foreground">
              Figure *
              <input
                value={o.figure}
                onChange={(e) => update(i, { figure: e.target.value })}
                placeholder="83%"
                className={inputClass}
              />
            </label>

            <label className="block text-xs text-muted-foreground">
              Caption
              <input
                value={o.caption}
                onChange={(e) => update(i, { caption: e.target.value })}
                placeholder="Test accuracy, EfficientNet-B7"
                className={inputClass}
              />
            </label>
          </div>
        </div>
      ))}

      {value.length < MAX ? (
        <button
          type="button"
          onClick={() => onChange([...value, { ...EMPTY }])}
          className="rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
        >
          + Add result
        </button>
      ) : (
        <p className="text-xs text-muted-foreground">
          Three is the maximum — the strip is a row of three.
        </p>
      )}
    </div>
  );
}
