# Prompt for a fresh session: project detail page as a case study

Copy everything below the line into a new Claude Code session started in this repo.

---

Rebuild `/projects/[slug]` as a case-study page, per `docs/project-detail-spec.md`.

Read these first, in this order:

- `docs/project-detail-spec.md` — scope, the research the layout is derived
  from, section order, data mapping, the width reasoning, acceptance checks.
- `docs/paper-design-system.md` — the shell, ink tokens, type roles, spacing
  rhythm, the two button shapes, colour discipline. The spec depends on it and
  does not repeat it.
- `docs/projects-page-spec.md` §on `/projects/[slug]` — what the page is today.
  The index half of that doc still governs `/projects`, which you are not
  touching.

A prototype exists as an artifact:
<https://claude.ai/code/artifact/d1725d98-798a-40a8-bb83-73b0b38647e8>

Read it for structure, spacing and the exact section order. Treat it as a visual
reference, not code to copy: it is one static HTML file with Google-hosted
Fraunces/Archivo/Plex Mono instead of our `next/font` locals, a CSS grid-paper
ground instead of the real `rice-paper.webp` sheet texture, hand-authored SVG
where the real page will show an uploaded image, and hardcoded Rice Leaf Disease
content. Everything in it with a dotted underline is invented placeholder copy —
do not ship any of that text.

## Do this first

Run `npm run migrate` and confirm it succeeds before writing any page code.

The four case-study columns (`role`, `outcomes`, `limitations`,
`architecture_image_url`) are written into `scripts/migrate.ts`, `lib/db.ts`,
`lib/validate.ts` and `components/admin/ProjectForm.tsx`, but the migration has
**not** been run against the database. Until it is, the admin cannot save and
the page has nothing to render. The migration is additive and idempotent
(`ADD COLUMN IF NOT EXISTS`), but `.env.local` points at the live Neon database —
ask me to confirm before you run it.

Then open `/admin`, fill in the new fields for **Rice Leaf Disease
Classification** as a real test row, and build against that. It already has real
figures to use: 83% test accuracy on EfficientNet-B7, 75% on VGG-16, three
disease classes.

## Key constraints

1. **`ProjectTimeline` is already built and switched off.** It is commented out
   at the bottom of `app/projects/[slug]/page.tsx`; the component, the `.flow`
   spine in `app/paper.css` and the `.pd-step` / `.pd-block` styles in
   `app/projects.css` are all complete. Un-comment it rather than rewriting it.
   Its `Milestone` shape has four fields — title, problem, approach, result —
   which is richer than the prototype drew; keep all four.
2. **Every new field is optional and every section it feeds must hide when
   empty.** Eight existing rows have none of them. This is the single most
   likely thing to get wrong, and spec §9 makes it the first acceptance check.
   Most projects will never have metrics, so a project with no `outcomes` has to
   look finished, not broken.
3. **`outcomes.figure` is text, not a number.** "83%", "+8 pts" and "3 weeks"
   all have to work. Do not tighten it to numeric.
4. **The sheet is ~1248px of content at a 1440px viewport**, which is why the
   layout is two-column throughout — spec §5 has the arithmetic and the reason.
   Do not centre a single prose column on it.
5. **Ink discipline.** `--foreground` and the two neutral greys mixed off it.
   Never `--muted-foreground` (`#64748b`) on paper: it is a blue slate and reads
   as the one cool thing on a warm page. No em dashes in any rendered prose.
6. 880px is the only breakpoint on the site. Do not add another.
7. `app/projects/[slug]/loading.tsx` mirrors the page section for section. Update
   it in the same pass or the skeleton reflows when the real content swaps in.
8. Server Components. Nothing new here needs `"use client"`.
9. **Do not touch**: the data model beyond what is already written, the
   `/projects` index, the `?type=` / `?tech=` filter URL contract, auth,
   `proxy.ts`, or admin. Admin deliberately keeps the plain Tailwind look.

## Two things need my input — ask, do not pick

- **Where `gallery_images` go.** The carousel stops being the hero. The images
  are real and populated. Options in spec §8: a captioned strip below the
  timeline, a plain grid at the end, or dropped from this page.
- **The label rail.** Spec §3 puts each section's `h2` in a 220px rail to the
  left of its content. That is a change to the shared design language — the
  homepage uses `.sec-head`, a full-width heading above the content. Show me
  both before committing to one.

## Working notes

Tailwind v4, CSS-first, no `tailwind.config.ts` — CLAUDE.md is out of date on
that. Page-level CSS lives beside the page in `app/projects.css`; write plain CSS
there rather than forcing grid rails and hairline rules into utilities.

Start by reading the spec and the current `page.tsx` and `loading.tsx`, then show
me a short plan before you edit anything.

Run `npm run lint` and `npm run build` before calling it done, and walk the
acceptance checks in spec §9 — in particular, load a project that has none of the
new fields and confirm the page has no empty strips, orphan headings or stray
rules.
