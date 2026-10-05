# Prompt for a fresh session

Copy everything below the line into a new Claude Code session started in this repo.

---

Implement the homepage redesign specified in `docs/homepage-redesign-spec.md`.

Read both of these before writing any code:

- `docs/homepage-redesign-spec.md` (scope, tokens, sections, data mapping)
- `docs/folder-stack-mechanics.md` (the sticky/CSS mechanics)

A working prototype exists as an artifact:
https://claude.ai/code/artifact/a9977a6e-d973-445f-9a69-98219d9f2f89
Read it for exact CSS values and markup structure. Treat it as a visual
reference only, not as code to copy verbatim: it is a single static HTML file
with hardcoded content and inlined base64 images, and it uses a warm colour
palette that we are deliberately NOT shipping.

Key constraints:

1. **Keep** the prototype's layout, interactions, and paper background.
   **Discard** its colour palette. Use the existing tokens already in
   `app/globals.css` (`--background`, `--foreground`, `--muted`,
   `--muted-foreground`, `--border`, `--accent`). The accent is the existing
   blue `#2563eb`. Section 4 of the spec has the full mapping table.
2. The folder stack has several non-obvious CSS values that were arrived at by
   measurement. Section 10 of the mechanics doc lists the load-bearing ones.
   Do not "tidy" them.
3. Cards come from Postgres via `getFeaturedProjects()` in `lib/db.ts`. The tab
   geometry must be driven by the row count, not hardcoded to 4. See section 7
   of the spec.
4. Server Components by default. Only the navbar scroll listener needs
   `"use client"`; keep it isolated in its own small component.
5. Homepage only. Do not touch `/projects`, `/about`, admin, auth, or the
   data model.

Note this repo uses Tailwind v4 CSS-first with no `tailwind.config.ts`
(CLAUDE.md is out of date on that). The folder stack leans on `calc()` with CSS
custom properties, sticky positioning, and pseudo-element overlays, so write it
as plain CSS in `globals.css` or a co-located CSS module rather than forcing it
into utilities. Tailwind is fine for the simpler sections. Call this exception
out in the PR description.

One open decision needs my input before you implement it: the case row shows a
year, but the `projects` table has no year column. Section 7 of the spec lays
out the two options. Ask me which I want rather than picking one.

Start by reading the two docs and the current `app/page.tsx`, then show me a
short plan before you start editing.

Run `npm run lint` and `npm run build` before you call it done, and verify the
acceptance checks in section 9 of the spec.
