# Project detail page — case-study rebuild

Spec for `/projects/[slug]`. Depends on `docs/paper-design-system.md` for the
shell, ink tokens, type roles and button shapes, and does not repeat them.
`docs/projects-page-spec.md` still governs the `/projects` index, which this
does not touch.

Prototype: <https://claude.ai/code/artifact/d1725d98-798a-40a8-bb83-73b0b38647e8>

---

## 1. Why

The page today is a sheet holding a title, an overview blob, a `Type`/`Stack`
`<dl>`, two buttons and a carousel. `ProjectTimeline` — the problem-solving
log — is built, styled, and commented out at the bottom of `page.tsx`.

Research into how other portfolios present a project detail page (§2) says the
overview blob is the weakest possible use of the space, and that the thing we
already built and switched off is the highest-signal section on the page.

## 2. What the research actually found

Nine sites read directly, not from listicles.

**Dev portfolios mostly have no detail page at all.**

| site                                           | detail page                                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| brittanychiang.com                             | none — links straight out to live site / GitHub                                                             |
| rauno.me/craft                                 | none — reverse-chron log, one button per entry                                                              |
| charliegerard.dev/project/on-face-interactions | title, one GIF, one sentence, a link. No date, stack, role or next/prev                                     |
| olaolu.dev/work/hellotax                       | title, 18-image carousel, long prose. Role/stack/timeline buried inside sentences. No metrics, no next/prev |

**Studio case studies are where the real template lives.** Five read in full:
Locomotive `scout-motors` and `destigmatize`, Instrument `nike-digital-design-system`,
Hello Monday `fingerspelling` and `zipline`.

|                      | Locomotive              | Instrument               | Hello Monday                 |
| -------------------- | ----------------------- | ------------------------ | ---------------------------- |
| metadata under title | tags · location · ©year | service tags             | Type · Client · Deliverables |
| opening              | about paragraph         | challenge statement      | problem + statistics         |
| body                 | full-bleed visuals      | named narrative sections | named concept subsections    |
| awards               | yes                     | no                       | yes                          |
| credits              | yes, by role            | disciplines, no names    | no                           |
| **metrics**          | **none**                | **none**                 | **none**                     |
| bottom               | **next project, named** | related, unlinked        | related carousel             |

Four conclusions, and they drive the whole layout below:

1. **Nobody shows metrics.** Zero of five. Every writing guide demands them.
   That gap is the differentiator, not a requirement to catch up on.
2. **All five lead with a metadata triplet** directly under the title.
3. **Four of five end on onward navigation.** The dead end is the one flaw
   they mostly avoid, and the one we currently have.
4. **None has an architecture diagram** — including Hello Monday's
   Cannes-winning ML project, which explains its machine learning in exactly one
   sentence. ML portfolios don't either, because they live in READMEs
   (`marcusmayo.github.io` is anchor links inside a README, not pages).

So the two things this page can do that essentially nothing else in the sample
does: **quantified outcomes** and **an architecture diagram**.

Guides also say: 3–5 purposeful images, not a carousel; readers scan before they
read; name the stack precisely because recruiters keyword-search exact tool names.

## 3. Section order

```
back link · prev/next
┌─ sheet ──────────────────────────────────────────────┐
│  masthead (existing .sheet-grid split)               │
│    left   title, meta triplet, problem, actions      │
│    right  hero image                                 │
│  outcome strip — 3 across, full sheet width          │
│  ─────                                               │
│  How I solved it        (ProjectTimeline, un-hidden) │
│  ─────                                               │
│  Architecture           (diagram, full width)        │
│  ─────                                               │
│  Stack                                               │
│  ─────                                               │
│  Limitations                                         │
└──────────────────────────────────────────────────────┘
next project, named
```

Every section between the rules is a **label rail + content split**,
`220px / minmax(0, 1fr)`, 48px gap: `h2` and its eyebrow in the rail, content in
the right column. This is what earns the sheet's width — see §5.

## 4. Data mapping

The four case-study columns are **written but not yet applied**. The migration,
the `lib/db.ts` types and SQL, the `lib/validate.ts` parsing and the admin form
fields all landed in the session that produced this spec — but `npm run migrate`
has NOT been run, so the live database does not have the columns yet.

**Run `npm run migrate` first.** It is idempotent (`ADD COLUMN IF NOT EXISTS`)
and additive, but `.env.local` points at the live Neon database, so confirm with
the repo owner before running it. Until it runs, saving a project from the admin
will fail on the missing columns.

| Page element      | Field                                                    | Status           |
| ----------------- | -------------------------------------------------------- | ---------------- |
| title             | `name`                                                   | existing         |
| meta triplet      | `types[]` · `year` (falls back to `created_at`) · `role` | `role` added     |
| problem statement | `overview`                                               | existing         |
| hero image        | `cover_image_url`                                        | existing         |
| outcome strip     | `outcomes` — `[{figure, caption}]`, max 3                | added            |
| How I solved it   | `milestones` — `{title, problem, approach, result}`      | existing, unused |
| architecture      | `architecture_image_url`                                 | added            |
| stack             | `tech_stack[]`                                           | existing         |
| limitations       | `limitations[]`, max 8                                   | added            |
| actions           | `live_url`, `github_url`                                 | existing         |
| next project      | derived from ordering                                    | no field         |

`outcomes.figure` is **text, not a number** — "83%", "+8 pts" and "3 weeks" all
have to be enterable. Do not "fix" this to numeric.

**Every new field defaults empty, and every section it feeds must hide when
empty.** Eight existing rows have none of them. A project with no `outcomes`
renders no strip; no `architecture_image_url`, no Architecture section; no
`limitations`, no Limitations section. This is load-bearing, not defensive
coding: most projects will never have metrics.

### Decided, do not re-open

- **No "Tool: Purpose" stack subtitles.** `tech_stack` is `text[]` and those raw
  strings are the `?tech=` filter links on `/projects`. Pairs would mean
  migrating rows, rewriting `TechStackInput`, and touching the filter contract,
  for a subtitle. Keep the plain list.
- **`gallery_images` stays**, but the masthead shows `cover_image_url` alone.
  Where the remaining gallery goes — a strip lower down, or dropped from this
  page — is the one open question in §8.

## 5. Width, and why the layout is two-column

The live sheet is far wider than it looks in a narrow prototype:

`.paper-page > *` caps at `--page-max: 1600px` → `.pd-page` adds 40px gutters →
`.sheet` adds 56px padding. At a 1440px viewport the content box is **~1248px**.
Above 1500px the shell's `zoom` steps scale the whole sheet (1.1 / 1.25 / 1.45),
so the proportions hold and the effective measure does not grow.

A single 68ch prose column on 1248px leaves ~500px of dead paper down the right
side. Hence: the masthead keeps the existing `.sheet-grid`
(`minmax(0,1fr) / minmax(0,1.05fr)`, 48px gap), and every section below gets the
label rail. Inside the timeline, Problem and Outcome sit **side by side** rather
than stacking — at this width the pair reads as a contrast, which is the point
of having two blocks.

## 6. What to build

1. **Un-comment `ProjectTimeline`.** It is complete: `components/ProjectTimeline.tsx`,
   the `.flow` spine in `app/paper.css`, the `.pd-step` / `.pd-block` styles in
   `app/projects.css`. `page.tsx` says where it goes. Heading stays
   "How I solved it." Note the existing shape has four fields — `title`,
   `problem`, `approach`, `result` — which is richer than the prototype drew.
2. **Masthead**: replace the `<dl class="sheet-facts">` with the meta triplet
   (mono, `·` separators, `--rule` coloured), and the paragraph stack with a
   single problem statement at `--display` 20px / 52ch.
3. **Outcome strip**: three equal columns, 1px `--hair` gaps, rules top and
   bottom, figure in Fraunces ~46px with `tabular-nums`, caption in mono
   uppercase. Collapses to stacked rows below 880px.
4. **Architecture section**: the image at full sheet width, in an
   `overflow-x: auto` container.
5. **Limitations**: plain `<ul>`, hairline between rows, em-dash marker.
6. **Next project**: a bordered card below the sheet, naming the project. Needs
   a `getAdjacentProjects(slug)` in `lib/db.ts` — order by the same key
   `/projects` uses so the sequence matches what the visitor just browsed.
7. **Prev/next in `.pd-top`**, beside the back link.

Carousel: `ImageCarousel` stops being the hero. Do not delete it until §8 is
answered.

## 7. Constraints

- 880px is the only breakpoint on the site. Do not add another.
- Ink: `--foreground`, plus the two neutral greys mixed off it. Never
  `--muted-foreground` (`#64748b`) on paper — it is a blue slate and reads as
  the one cool thing on a warm page.
- No em dashes in any prose this page renders.
- Server Components. Nothing here needs `"use client"` except what already does.
- Do not touch: the data model, `/projects` index, the filter URL contract,
  auth, `proxy.ts`, admin.
- `app/projects/[slug]/loading.tsx` mirrors this page section for section and has
  to be updated alongside it, or the skeleton reflows on swap.

## 8. One open decision

**Where do `gallery_images` go?** The research is unambiguous that a carousel is
the wrong hero — olaolu.dev runs 18 slides and the guides say 3–5 purposeful
images. But the field is populated and the images are real. Options: a captioned
strip below the timeline, a plain grid at the end, or drop them from this page.
Ask before picking.

## 9. Acceptance checks

- A project with no `outcomes`, no `architecture_image_url` and no `limitations`
  renders correctly — no empty strips, no orphan headings, no stray rules. Test
  against a real seeded row, not a fixture.
- A project with all four renders the full page.
- `milestones` with only a `title` renders a step with no empty blocks.
- Sheet content box measures ~1248px at a 1440px viewport; nothing scrolls
  horizontally except the diagram container.
- Prev/next wrap at the ends of the list rather than 404ing.
- Skeleton matches the real section order.
- `npm run lint` and `npm run build` pass.
