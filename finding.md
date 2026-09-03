# Findings — homepage feedback (2026-09-03)

Source: annotated screenshot of `/` from a review session. Two items.

---

## 1. Featured projects marquee is annoying — replace with a static top 3

**Feedback (verbatim):** "this part is annoying of the moving thing, its too slow too
fast, hr not gonna see it in detail, instead just show the top 3 that i want to show
the most"

**Where:**

- [components/ProjectCarousel.tsx](components/ProjectCarousel.tsx) — auto-scrolling
  draggable marquee (`SPEED = 40` px/s, duplicated track, fling momentum).
- [app/page.tsx:26](app/page.tsx:26) — `getFeaturedProjects(8)` feeds it.
- [lib/db.ts:51](lib/db.ts:51) — `getFeaturedProjects` = `ORDER BY created_at DESC LIMIT n`.

**Problems:**

1. Continuous motion competes with reading. Cards half-clipped at both edges
   (screenshot shows a cropped first card and a sliced fourth), so nothing is fully
   readable at any instant.
2. Perceived speed is inconsistent — the drag fling decays back to base speed over
   `FRICTION_TAU = 0.9s`, so a nudge makes it lurch then crawl.
3. Recruiter/HR scan pattern is a few seconds of static scanning, not dwelling on a
   moving belt. Motion adds no information here.
4. No curation: "featured" is really "3 newest". The user wants to *choose* the top 3.

**Proposed fix:**

- Replace the carousel on the homepage with a static 3-up grid
  (`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`) of `ProjectCard`, keep the
  "View all →" link for the rest.
- Change `getFeaturedProjects(8)` → `(3)` in [app/page.tsx](app/page.tsx).
- Add real curation: `projects.featured_rank` (`int`, nullable) or
  `is_featured boolean + sort_order int`. Order by that, fall back to `created_at`.
  Needs a migration + an admin UI control (pin / rank field) — no such column today.
- Keep `ProjectCarousel.tsx` only if it's still used elsewhere; otherwise delete it
  (check `ImageCarousel.tsx` is the separate gallery component — it is).

**Open decision:** which 3 projects, and whether ranking is a DB column (admin-editable)
or a hardcoded slug list in `content/`. DB column is the right call given the admin CRUD
model in CLAUDE.md.

---

## 2. Hero tagline should mention the TensorFlow Developer Certification

**Feedback:** add mention of the TensorFlow Developer Certification to the hero line.

**Where:** [components/Hero.tsx:41](components/Hero.tsx:41)

**Current:**

> AI Engineer building LLM-powered products, real-time Gemini systems, deep learning for
> computer vision, and full-stack apps on Google Cloud.

**Proposed (option A — inline, shortest):**

> TensorFlow Developer certified AI Engineer building LLM-powered products, real-time
> Gemini systems, deep learning for computer vision, and full-stack apps on Google Cloud.

**Proposed (option B — separate credential line, more scannable):** keep the tagline as
is, add a small line under it:

> TensorFlow Developer Certificate · Google

Option B reads better — the sentence is already long (3 clauses), and a credential
rendered as its own chip/line is what a recruiter's eye lands on. Option A risks
burying it mid-sentence.

**Also consider:** add "TensorFlow Developer Certificate" to `highlights` in
[content/about.ts](content/about.ts) so it appears in the About-me highlights list, and
verify it's on the CV.

---

## Suggested order

1. Hero credential line (one file, no schema change).
2. Static top-3 grid using existing `created_at` order (one file, ships immediately).
3. Featured-rank column + admin control (migration + admin UI) so the top 3 are curated.
