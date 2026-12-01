# Homepage redesign spec: paper / folder-stack

Target: replace the current homepage (`app/page.tsx`) with a paper-textured,
folder-stack layout. Prototype was iterated to a signed-off state; this document
records the exact values so they do not have to be rediscovered.

Companion doc: `docs/folder-stack-mechanics.md` (the sticky/CSS mechanics and the
pixel-level gotchas). Read that one before touching the stack.

---

## 1. Scope

In scope, homepage only:

1. Transparent sticky navbar (avatar + name, nav buttons, Download CV).
2. Intro paragraph block.
3. Folder stack of featured projects (the centrepiece).
4. "My experience so far" timeline.
5. Contacts footer.

Out of scope: `/projects`, `/projects/[slug]`, `/about`, admin. Do not change the
data model, auth, or routing.

---

## 2. Stack facts (verified in repo, 2026-09-06)

- Next 16 App Router, React 19, TypeScript.
- Tailwind v4, CSS-first. There is **no `tailwind.config.ts`**; tokens live in
  `@theme inline` inside `app/globals.css`. CLAUDE.md is out of date on this point.
- **Light only.** There is no dark mode and no theme toggle; `next-themes` has
  been removed and `:root` sets `color-scheme: light`. (Superseded: this doc
  previously described a `next-themes` class strategy.)
- Existing fonts wired as CSS vars: `--font-space-grotesk` (heading),
  `--font-archivo` (body).
- Server Components by default. Only the scroll listener needs `"use client"`.
- `framer-motion` is available and already used via `components/motion/Reveal`.

---

## 3. Assets

Already copied into the repo:

- `public/textures/grid-paper.png` (65 KB) - page background, the faint grid with
  cross ticks.
- `public/textures/rice-paper.png` (1.0 MB) - folder card + tab texture.

Reference them with plain CSS `url("/textures/....png")`. Do **not** inline them
as base64 (the prototype did, purely because an artifact is a single file).

Consider running the 1 MB rice-paper through an optimiser, or converting to
`.webp`, before shipping. It is loaded on every card.

---

## 4. Design tokens

**Reuse the existing palette in `app/globals.css`. Do not introduce a new one.**

The prototype used a warm paper palette (cream, indigo, ochre). That was
rejected: the layout, UX, and paper background are keepers, the colours are not.
Ship this with the app's existing blue-accent system.

Existing tokens, already defined:

| Token                | Light     | Role in this design                                  |
| -------------------- | --------- | ---------------------------------------------------- |
| `--background`       | `#fafafa` | base under the paper texture                         |
| `--foreground`       | `#09090b` | primary text, avatar fill, solid CTA                 |
| `--muted`            | `#e8ecf0` | thumbnail placeholders, footer button fill           |
| `--muted-foreground` | `#64748b` | secondary text, labels, tags, captions               |
| `--border`           | `#e4e4e7` | hairlines: dividers, card borders, tab borders       |
| `--card`             | `#ffffff` | reserved, surfaces that must read pure white         |
| `--accent`           | `#2563eb` | the blue: eyebrows, hover fills, list markers, links |

There are no `.dark` variants; the tokens above are the whole palette.
Nothing new to define.

### Mapping from the prototype

If you are reading prototype CSS, translate as you go:

| Prototype                   | Use instead          |
| --------------------------- | -------------------- |
| `--paper`                   | `--background`       |
| `--paper-2`                 | `--muted`            |
| `--ink`                     | `--foreground`       |
| `--ink-soft`                | `--muted-foreground` |
| `rgba(120,120,120,.4)`      | `--border`           |
| `--indigo` (accent)         | `--accent`           |
| `--ochre` (markers, badges) | `--accent`           |

So: the ochre list markers and the indigo eyebrow/hover both become the blue
accent. One accent colour for the whole page, not three.

### Hard rule: text stays neutral, never warm

`--foreground` and `--muted-foreground` are already neutral/cool, so this comes
free. Recording it because an earlier pass used warm near-black (`#221d16` /
`#5c5344`) to match the paper and it was rejected twice as "brownish". Surfaces
and the paper texture may stay warm; text may not.

### Typography

Four faces, each with a job:

| Face             | Role                                              |
| ---------------- | ------------------------------------------------- |
| Fraunces (serif) | Section headings, avatar monogram, italic accents |
| Archivo          | Body copy, project titles, footer heading         |
| Satoshi          | The intro paragraph only                          |
| IBM Plex Mono    | Labels, tags, years, tab text, buttons, nav       |

Archivo is already loaded. Add the other three via `next/font/google` in
`app/layout.tsx` and expose them as CSS vars, matching the existing pattern.
Do not use a `<link>` to Google Fonts.

**Satoshi is self-hosted, not a Google font.** It is the face used on the
supdima reference site (confirmed by inspecting its loaded font faces: Satoshi
at 400, 500, and 700). It comes from Fontshare, which is free to use, so:

1. Download the Satoshi woff2 files from Fontshare.
2. Put them in `public/fonts/`.
3. Load with `next/font/local` in `app/layout.tsx`, expose as a CSS var, and use
   weights 400 and 500 (the intro only needs 400).

> Prototype discrepancy: the artifact prototype substitutes **Plus Jakarta Sans**
> wherever Satoshi appears. That is only because an artifact can load stylesheets
> from Google Fonts and nowhere else, so Satoshi could not be loaded there. The
> real site has no such restriction. Use Satoshi, and read any
> `"Plus Jakarta Sans"` in the prototype CSS as meaning Satoshi.

### Prose rule

No em dashes anywhere in visible copy. Use commas, colons, or full stops.
This applies to the copy in this redesign and any copy added later.

---

## 5. Page background

```css
body {
  background-color: var(--background);
  background-image: url("/textures/grid-paper.png");
  background-size: cover;
  background-position: center top;
  background-attachment: fixed;
  background-repeat: no-repeat;
}
body::before {
  /* white wash over the texture */
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: #ffffff;
  opacity: 0.5;
}
body > * {
  position: relative;
  z-index: 1;
} /* keep content above the wash */
```

The 50% figure is deliberate (it was dialled down from 82%). Dark mode uses
`#1b1712` at `.82` instead.

---

## 6. Sections

### 6.1 Navbar

- `position: sticky; top: 0; z-index: 20;` background **transparent**, no border,
  no shadow. It must read as invisible at rest.
- `z-index: 20` is load-bearing: the folder cards use `z-index: 1..4` and will
  render over the navbar if it sits any lower.
- Left: 38px circular avatar (`--foreground` fill, `--background` italic Fraunces monogram),
  then name `Bram Raiskay Chandra` (14.5px/600) over role `AI Engineer`
  (12.5px, `--muted-foreground`).
- On scroll past 40px, add a `scrolled` class: the whole left block collapses
  (`max-width: 0; opacity: 0`) with a 0.3s transition.
- Right: `Projects`, `About` as **fixed 84px wide** centred buttons (8px radius,
  transparent border), then a solid `Download CV` button (`--foreground` bg, `--background`
  text, 8px radius).
- The fixed 84px width is deliberate, see the hover animation below.
- When scrolled, the nav buttons gain `backdrop-filter: blur(8px)` only. No
  background fill, no border. The navbar itself stays fully transparent.

**Nav hover = font cycle.** On hover the label steps through all four typefaces
and lands on italic Fraunces:

```css
@keyframes font-cycle {
  0% {
    font-family: "IBM Plex Mono", monospace;
    font-style: normal;
  }
  20% {
    font-family: "Archivo", sans-serif;
    font-style: normal;
  }
  40% {
    font-family: "Satoshi", sans-serif;
    font-style: normal;
  }
  60% {
    font-family: "Fraunces", serif;
    font-style: normal;
  }
  80% {
    font-family: "Fraunces", serif;
    font-style: italic;
  }
  100% {
    font-family: "Fraunces", serif;
    font-style: italic;
  }
}
.topnav a:hover {
  animation: font-cycle 0.6s steps(1) forwards;
}
```

No colour change, no background, no border on hover. The 84px fixed width stops
the button resizing as the face changes. Gate the animation behind
`prefers-reduced-motion` (globals.css already has a global reduce rule, verify it
covers this).

### 6.2 Intro

- `padding: 190px 40px 200px`.
- Single paragraph, Satoshi, `font-size: 20px`, `line-height: 1.5`,
  `max-width: 828px`, colour `--muted-foreground`.
- No heading, no photo, no button. All three were tried and removed.
- Copy currently reads:

  > TensorFlow Developer certified, with a background in machine learning and a
  > real crush on AI. That led me onto an R&D team as an AI Engineer, improving
  > response times for AI assistants and roughly halving an itinerary's running
  > cost, then shipping full-stack apps on Google Cloud. Now at Apple Developer
  > Academy Bali, picking up AI/ML adjacent frameworks through iOS.

  Keep the "crush on AI" hook; it was specifically requested. Keep the
  response-time and cost work clearly separated by product category.

### 6.3 Folder stack

The centrepiece. Full mechanics in `docs/folder-stack-mechanics.md`.

Shape per card: a tab sticking up from the top edge, a case row
(tags centred, year right), then a two column body of thumbnail + text.
Cards alternate sides via a `flip` class on odd indexes.

### 6.4 Experience timeline

- Eyebrow `TIMELINE`, heading "My experience so far." (Fraunces).
- Vertical dashed spine, 32px numbered circles (`04` down to `01`, newest first).
- Hover on a row tints its dot `--accent` (blue) and rotates it slightly.
- Bullets use `text-wrap: pretty` to stop single-word orphan lines. This was an
  explicit request.
- Source data from `content/about.ts` (`experience`, `education`). Dates render
  as "Mar 2026 to Present", not with an en dash.

### 6.5 Footer

- Top row: `Open to full-time position` left, `Reach out anytime, i wont ghost you!` italic right.
  No divider under it.
- `Contacts` heading, Archivo 600, `clamp(32px, 4.6vw, 56px)`.
- Centred block: name and email side by side as labelled fields
  (value on top, `Bali, Indonesia` / `Email` caption under), then
  LinkedIn / GitHub / Download CV as filled buttons.
- `2026` bottom left.

---

## 7. Data mapping

The prototype had four hardcoded cases. Real cards come from Postgres via
`getFeaturedProjects(4)` in `lib/db.ts` (already exists).

| Card element              | Source                                       |
| ------------------------- | -------------------------------------------- |
| Tab label                 | `Case {i + 1} - {total}`, derived from index |
| Tags (centre of case row) | `types[]`, joined with ", "                  |
| Year (right of case row)  | **See open question below**                  |
| Title                     | `name`                                       |
| Description               | `tldr`, falling back to `description`        |
| Thumbnail                 | `cover_image_url` via `next/image`           |
| "View case" link          | `/projects/{slug}`                           |

### Open question: the year

The `projects` table has no year column. Options:

1. Derive from `created_at` (zero migration, but reflects when the row was
   created, not when the work happened).
2. Add a nullable `year` column plus an admin form field (accurate, needs a
   migration in `scripts/migrate.ts` and a field in `components/admin/ProjectForm.tsx`).

Option 2 is more correct. Confirm with Bram before migrating.

### Variable card count

The prototype hardcodes 4 tabs at 20% width each. Do not hardcode this. Drive it
off the row count:

```
tab width = calc((100% / N) - 10px)
tab left  = calc(-1px + var(--i) * (100% / N))
```

with `N` = number of cards and `--i` = index, both passed as inline CSS custom
properties from the server component. This keeps the 10px gap and the flush
right edge at any N. Guard for N = 0 (render nothing) and N = 1.

---

## 8. Implementation notes

- Build the stack as a Server Component that maps rows to `<FolderCard>`.
  Pass `--i` and `--n` as inline style custom properties.
- Only the navbar scroll listener needs `"use client"`. Keep it in its own small
  component so the rest of the page stays server-rendered.
- Prefer plain CSS in `globals.css` (or a co-located CSS module) for the stack.
  It leans on `calc()` with custom properties, sticky, and pseudo-element washes,
  which are clumsy to express as Tailwind utilities. Tailwind stays fine for the
  simpler sections. This is a deliberate, documented exception to the
  "Tailwind only" rule in CLAUDE.md; flag it in the PR.
- Respect `prefers-reduced-motion` for the font cycle and any transforms.
- Run `npm run lint` and `npm run build` before considering it done.

## 9. Acceptance checks

1. Cards stack with a constant 17px step; the gap never collapses while scrolling.
2. Card 4 pins like the others rather than sliding past the top.
3. Tabs sit in a row across the left 80%, 10px gaps, right 20% shows the stacked rims.
4. Card 1's tab meets its card with one unbroken line, no step and no double line.
5. Navbar stays above the cards at every scroll position.
6. Text is neutral grey/black; the only accent colour on the page is the
   existing blue `--accent`. No cream, indigo, or ochre from the prototype.
7. Under 880px: tabs hidden, cards static and stacked vertically, page readable.
8. Keyboard focus is visible on every nav item, card link, and footer button.
