# Projects pages: paper redesign spec

Brings `/projects` and `/projects/[slug]` onto the paper design language.

Read `docs/paper-design-system.md` first. This document only covers what is
specific to these two routes; every token, type role, control and audit lives
there and is not repeated here.

**Do not change** the data model, `lib/db.ts`, the filter URL contract, admin, or
auth. This is a presentation pass.

---

## 1. What is wrong today

Both routes are the original generic Tailwind build. Measured or read from the
shipped code:

| Problem | Today | Target |
| --- | --- | --- |
| No paper ground | plain `--background`, no texture | `.paper-page` shell |
| Wrong display face | `font-heading` is Space Grotesk | Fraunces 480 |
| Invisible hairlines | `border-border` `#e4e4e7`, **1.15:1** against paper | `--foreground` for structure, `--rule-ink` at 1.92:1 for separation |
| Wrong gutter | `max-w-5xl px-4`, so 16px and centred | 40px, full bleed |
| No mono labels | tags and dates in Archivo | mono 12px, `0.02em`, `--muted-foreground` |
| Wrong radii | `rounded-lg` (8px) everywhere | 14px surfaces, 8px controls, 999px pills |
| Ad hoc buttons | `rounded bg-accent px-5 py-2.5` on the detail page | `.cta` and `.btn` |
| Reveal without a no script guard | content invisible with JS off | `@media (scripting: none)` |

`max-w-6xl` on the detail page against `max-w-5xl` on the index is also an
inconsistency worth removing while we are here.

---

## 2. `/projects` index

### Structure

```
.paper-page
  (site nav, per design system §13)
  header .proj-head          "Projects" + one line of copy + the count
  <hr class="rule">
  filters .proj-filters      type chips, tech select, active filter summary
  grid .proj-grid            ProjectCard xN
  (empty state, when filtered to nothing)
  <hr class="rule">
  (site footer)
```

### Header

Mirror the homepage's `.intro` rhythm but shorter, since this is an index and
the work should start high on the page.

- `h1` "Projects" in Fraunces 480 at `clamp(28px, 3.4vw, 42px)`, the same
  section heading step as "My experience so far."
- One supporting line in `--muted-foreground` at 15px. Keep the existing copy,
  "Everything I've built and shipped."
- A mono count on the right of the same row: `{n} projects`, 12px,
  `--muted-foreground`. This is the "spec sheet" tell that ties the page to the
  card case rows.
- Section padding `96px 40px 40px`. Not the homepage's 190px; that generous
  space is a hero device and an index does not want it.

### Filters

Keep the existing behaviour exactly: filtering rewrites the URL with
`history.replaceState` and never navigates. Only the skin changes.

- Type chips become mono 12.5px, `0.02em`, `padding: 9px 16px`,
  `border-radius: 999px`, `1px solid var(--rule-ink)`, transparent background.
- The selected chip inverts: `background: var(--foreground)`,
  `color: var(--background)`, border matches. **Selection is neutral, not blue.**
  Blue stays reserved for hover and focus per design system §8.
- The `framer-motion` `layoutId` sliding pill currently behind the active chip
  should be kept, retargeted to the inverted fill.
- The tech `<select>` keeps its custom chevron; restyle to mono 12.5px with a
  `--rule-ink` border and an 8px radius.
- Active filter summary line in mono 12px, `--muted-foreground`, with a "Clear"
  `.btn`.

Filters sit directly under the first `<hr class="rule">` with 24px of clearance.

### The card

This is the main design decision on the page. **Do not reuse `.folder`.** The
folder card is 640px tall, textured, sticky and staggered; a grid of them would
be unreadable. Build a quieter relative, `.proj-card`:

```css
.proj-card {
  display: flex;
  flex-direction: column;
  background-image: url("/textures/rice-paper.webp");
  background-size: cover;
  background-position: center;
  /* NOT `fixed`: this card has no transform, so a fixed attachment would
   * anchor the texture to the viewport and slide it under the card on scroll.
   * See design system §6. */
  background-attachment: scroll;
  border: 1px solid var(--foreground);
  border-radius: 14px;
  overflow: hidden;
}
```

Contents, top to bottom:

1. **Case row**, mirroring `.case-row` on the homepage: mono 12px,
   `--muted-foreground`, `padding: 12px 16px`, the joined `types[]` on the left
   and the year on the right.
2. **Thumbnail**, `aspect-ratio: 16 / 10`, `object-fit: cover`, with a 1px
   `--rule-ink` top and bottom edge so it reads as a plate on the paper rather
   than a floating image. Keep `next/image` with `fill` and the existing `sizes`.
3. **Title** in Archivo 600 at 19px, `line-height: 1.2`.
4. **Tech pills**, mono 11.5px, `--muted-foreground`, `--rule-ink` hairline,
   999px radius. Cap at three plus a `+n` overflow chip so cards stay level.

Hover: the border stays black and the card lifts very slightly
(`translateY(-2px)`) with the soft homepage shadow fading in. **Do not turn the
border blue on hover**; the existing `hover:border-accent` is a colour discipline
violation. The whole card remains one `<Link>`, so focus lands once.

### Grid

```css
.proj-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  padding: 32px 40px 80px;
}
```

`auto-fill` with a `minmax` floor rather than fixed column counts, so there is
still exactly one breakpoint (design system §5). Under 880px the gutter drops to
20px and the floor to `minmax(240px, 1fr)`.

### Empty state

When filters match nothing: mono 15px, `0.06em`, uppercase,
`--muted-foreground`, centred in the grid area with 80px of vertical padding,
reusing the `.proj-thumb.is-empty` treatment already in `home.css`. Copy: "No
projects match these filters." plus a "Clear filters" `.btn`. No em dashes.

### Motion

Wrap each card in `RevealItem` if the grid children are list items, or `Reveal`
otherwise, with `delay={Math.min(i * 0.06, 0.3)}`. Add the guard:

```css
@media (scripting: none) {
  .proj-card-wrap { opacity: 1 !important; transform: none !important; }
}
```

---

## 3. `/projects/[slug]` detail

### Structure

```
.paper-page
  (site nav)
  back link                  mono 12px, "Back to projects"
  header                     title, types, year, tech
  <hr class="rule">
  carousel                   ImageCarousel, framed
  body                       prose
  actions                    .cta live link + .btn repo
  <hr class="rule">
  milestones                 ProjectTimeline
  (site footer)
```

### Column and gutter

Settle on **one** measure. Content column `max-width: 760px`, left aligned
inside the 40px gutter rather than centred, so it lines up with the page
dividers and the nav. Full bleed elements (carousel, dividers) run the full
gutter width. This replaces the current `max-w-6xl` outer with `max-w-3xl`
inner mix.

### Header

- Back link above everything: mono 12px, `--muted-foreground`, with the same
  `svg` arrow as `.btn`, arrow pointing left, translating `-2px` on hover.
- `h1` in Fraunces 480 at `clamp(32px, 4.6vw, 56px)`. This is the largest type
  on the page, matching the footer heading step.
- A mono meta row under it: types joined with ", ", then the year, separated by
  a thin `--rule-ink` vertical bar. 12px, `--muted-foreground`.
- Tech list as pills, identical to the index card pills.

### Carousel

Keep `ImageCarousel` behaviour. Frame it: 14px radius, 1px `--foreground`
border, `overflow: hidden`, so it reads as the same family of surface as the
cards. Dots or arrows use `--foreground` at rest and accent on hover.

### Prose

`max-width: 66ch`, 16px, `line-height: 1.7`, `--foreground` at full strength for
readability. `text-wrap: pretty`. Paragraph spacing 16px. This is the one place
on the site with sustained reading, so it gets the widest comfortable measure
rather than the 42ch card measure.

### Actions

`.cta` for the live link (the one action that matters), `.btn` for the repo.
Delete the current bespoke `rounded bg-accent px-5 py-2.5` and
`rounded border border-border` pair.

### Milestones

`ProjectTimeline` should adopt the homepage `.exp-flow` treatment, since they are
the same idea rendered twice:

- Dashed spine at `--spine-ink`, `repeating-linear-gradient(0deg, ... 0 6px, transparent 6px 12px)`.
- Numbered dots, 32px, `--background` fill, `--rule-ink` hairline, mono 11px
  count, `--muted-foreground`.
- Dot tints to accent only on row hover.
- Dates in mono 12px `--muted-foreground`, **not** accent.

Consider extracting the shared spine into a `.flow` block in `app/paper.css` and
having both the About experience list and this milestone list use it, rather
than maintaining the CSS twice.

---

## 4. Order of work

1. **Extract `app/paper.css`** per design system §2 and import it in
   `app/layout.tsx`. Nothing else can be done cleanly first.
2. **Unify the chrome** (design system §13, decided): promote `HomeNav` and
   `Contacts` site wide, delete `Nav.tsx` and `Footer.tsx`. Do it before the page
   work, because it changes the top and bottom of both routes.
3. `/projects` index: shell and header, then filters, then the card, then the
   grid and empty state.
4. `/projects/[slug]`: shell and column, then header, carousel frame, prose,
   actions.
5. `ProjectTimeline` onto the shared spine treatment.
6. Motion guards on both routes.
7. `npm run lint`, `npm run build`, then §5.

---

## 5. Acceptance checks

Measure these, do not eyeball them. `docs/folder-stack-mechanics.md` §9 has the
method and the three environment traps: the dev server renders blank under
headless Chrome, the page scrolls smoothly so `scrollTop` reads stale, and a
hidden browser pane returns zero geometry.

1. **Ground matches the homepage.** `.paper-page::before` computes the same
   `background-image` on `/`, `/projects` and `/projects/[slug]`, and the page
   composites to rgb(243.6) with red minus blue 0.0.
2. **Gutter is 40px** on both routes, 20px under 880px, and every
   `<hr class="rule">` measures 1px tall at `--rule-ink` and spans
   `viewportWidth - 80`.
3. **No `--border` survives** on either route:
   ```js
   [...document.querySelectorAll('.paper-page *')]
     .filter(el => getComputedStyle(el).borderTopColor === 'rgb(228, 228, 231)')
     .map(el => el.className);   // must be []
   ```
4. **Type roles are right.** Every `h1`/`h2` resolves to Fraunces; every tag,
   date and count resolves to IBM Plex Mono. No element resolves to Space Grotesk.
5. **Colour discipline.** Both audits in design system §8 come back clean: warm
   text `[]`, non neutral colours limited to `rgb(100,116,139)` and
   `rgb(37,99,235)`.
6. **Card texture does not slide.** Measure the rendered texture offset inside a
   `.proj-card` at scrollY 0 and at scrollY 1200; it must be identical, which
   confirms `background-attachment: scroll`.
7. **Filters still work and still do not navigate.** Selecting a type updates
   the URL query, the result count changes, and `performance.getEntriesByType('navigation')`
   shows no new navigation.
8. **Focus is visible on every stop**, `outline: 2px solid rgb(37,99,235)` at
   2px offset, measured by dispatching real Tab keys rather than calling
   `el.focus()`, which does not trigger `:focus-visible`.
9. **No script fallback.** With scripting disabled, every card and section has
   computed `opacity: 1`. Check the served HTML for `style="opacity:0"` and
   confirm the `@media (scripting: none)` rule covers each class that carries it.
10. **Under 880px**: single column grid, 20px gutter, no horizontal scroll
    (`scrollWidth <= innerWidth`).
