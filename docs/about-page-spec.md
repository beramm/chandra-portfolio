# About page: paper redesign spec

Brings `/about` onto the paper design language.

Read `docs/paper-design-system.md` first. This document covers only what is
specific to this route.

`/about` is the easiest of the three pages to convert, because it is a single
column of prose and lists with no filtering, no images and no sticky behaviour.
It is a good first target if you want to validate the extracted `app/paper.css`
before touching `/projects`.

**Do not change** `content/about.ts`. The copy stays; only its presentation
changes. One exception is noted in §6.

---

## 1. What is wrong today

Same family of problems as `/projects`, plus two colour discipline violations
that are specific to this page.

| Problem | Today | Target |
| --- | --- | --- |
| No paper ground | plain background | `.paper-page` |
| Wrong display face | `font-heading`, Space Grotesk | Fraunces 480 |
| Wrong gutter | `max-w-3xl px-4`, centred | 40px, full bleed, 66ch measure |
| Invisible hairlines | `border-l border-border` on the timeline, `border-border` on cards, **1.15:1** | `--spine-ink` spine, `--rule-ink` outlines |
| **Accent misuse** | Experience dots are solid `bg-accent` | neutral dot, accent on hover only |
| **Accent misuse** | Highlights bullets are `★` in accent | neutral mark, or mono index |
| No mono labels | periods in Archivo uppercase | mono 12px `--muted-foreground` |
| Sections separated by margin only | `mt-14` | `<hr class="rule">` |
| Reveal without a no script guard | invisible with JS off | `@media (scripting: none)` |

The two accent misuses matter more than they look. Design system §8 restricts
blue to interactive things, and a page with blue stars and blue dots reads as
though half of it is clickable when none of it is.

---

## 2. Structure

```
.paper-page
  (site nav, per design system §13)
  header .about-head         "About" + bio prose
  <hr class="rule">
  section .about-exp         Experience, on the shared flow spine
  <hr class="rule">
  section .about-edu         Education
  <hr class="rule">
  section .about-highlights  Highlights
  <hr class="rule">
  section .about-skills      Skills
  (site footer)
```

Section padding `64px 40px 20px`, matching `.experience` on the homepage.
Section headings sit in an `.about-head` block with 32px below, matching
`.exp-head` after its eyebrow was removed.

---

## 3. Header and bio

- `h1` "About" in Fraunces 480 at `clamp(28px, 3.4vw, 42px)`.
- Bio paragraphs get the homepage lead treatment: Satoshi at 20px,
  `line-height: 1.5`, `max-width: 828px`, `--muted-foreground`. This is the one
  place on the site besides the homepage intro that earns the Satoshi face, and
  it makes the two pages feel like the same voice.
- Paragraph spacing 16px.
- Header padding `96px 40px 40px`, same as the `/projects` header.

Consider a mono eyebrow above the `h1` giving location and role, for example
`Bali, Indonesia / AI Engineer`, 12px, `0.1em`, uppercase,
`--muted-foreground`. The homepage removed its "Timeline" eyebrow because it was
redundant next to a self describing heading; here an eyebrow carries real
information, so it earns its place. Optional.

---

## 4. Experience

This section and the homepage timeline render the same shape of data and should
look identical. Reuse the homepage treatment rather than the current
`border-l` list.

Per `docs/projects-page-spec.md` §3, extract the spine into a shared `.flow`
block in `app/paper.css` and have the homepage `.exp-flow`, this section, and
`ProjectTimeline` all use it. Three copies of the same list is how they drift.

- Dashed spine, `--spine-ink`,
  `repeating-linear-gradient(0deg, var(--spine-ink) 0 6px, transparent 6px 12px)`,
  1px wide, inset `left: 15px`.
- Row grid `32px 1fr` with a 20px gap, 22px vertical padding.
- Dot: 32px circle, `--background` fill, **1px `--rule-ink` border**, mono 11px
  index in `--muted-foreground`. Numbered descending so the count runs down to
  the earliest entry, as on the homepage.
- Hover tints the dot to accent with `scale(1.08) rotate(-6deg)`. **This is the
  only accent on the section.**
- Role title Archivo 600 at 19px; organisation mono 12.5px
  `--muted-foreground`; period mono 12px `--muted-foreground` pushed right.
- Points at 14.5px / 1.6, `max-width: 66ch`, `text-wrap: pretty`, with
  `::marker` in accent.

The current `absolute -left-[1.85rem]` dot positioning goes away entirely; the
grid places the dot.

---

## 5. Education

Currently a `rounded-lg border-border bg-card` box, which is the only card on the
page and reads as an orphan. Two options:

**Preferred: drop the box.** Render Education as a single row using exactly the
Experience treatment, one entry on the same spine. The two are the same kind of
thing and the visual split is arbitrary. This also removes the last
`bg-card` on the page.

**If you want it to stay distinct:** make it a proper paper surface, matching the
`/projects` card: rice paper texture, 1px `--foreground`, 14px radius,
`background-attachment: scroll`. Not `bg-card` with a faint border.

Pick one. Do not leave it as the current in between.

---

## 6. Highlights

Replace the accent `★` with one of:

- **Preferred:** a mono index, `01` `02` `03`, 11px, `--muted-foreground`, in a
  28px column. This matches the numbered dots elsewhere and adds no new
  vocabulary.
- Or a neutral `--foreground` mark at reduced size.

Text at 15px / 1.6, `--foreground`, `max-width: 66ch`. Row spacing 12px.

If any highlight string in `content/about.ts` contains an em dash, replace it
with a comma or a full stop per design system §11. That is the only content edit
this spec authorises, and it is a house style rule rather than a redesign.

---

## 7. Skills

The pill vocabulary is already close; it just needs the paper tokens.

- Group label: mono 12px, `0.1em`, uppercase, `--muted-foreground`, 12px below.
- Pills: mono 12.5px, `padding: 7px 14px`, `border-radius: 999px`,
  `1px solid var(--rule-ink)`, transparent fill, `--foreground` text.
- Gap 8px, wrapping.
- Group spacing 28px.

These are not interactive, so they get no hover state and no accent. If they ever
become filter links into `/projects?tech=`, they should adopt the `.btn` hover
instead, and at that point the accent is justified.

---

## 8. Motion

Every section is already wrapped in `Reveal`. Keep that, add the stagger cap on
the Experience rows, and add the guard:

```css
@media (scripting: none) {
  .about-reveal,
  .about-exp .flow-item {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

The Experience rows are list items, so they need `RevealItem` rather than
`Reveal`; wrapping an `<li>` in a `motion.div` would put a non list child between
the `<ol>` and its rows and collapse the grid. This is exactly why
`components/home/RevealItem.tsx` exists.

---

## 9. Order of work

1. Extract `app/paper.css` (design system §2) if `/projects` has not already
   done it.
2. Unify the chrome (design system §13, decided): `HomeNav` and `Contacts` go
   site wide, `Nav.tsx` and `Footer.tsx` are deleted.
3. Shell, gutter, header and bio.
4. Extract the shared `.flow` spine; move the homepage timeline onto it first so
   any regression shows up against known measurements, then bring Experience
   over.
5. Education, per the §5 choice.
6. Highlights and Skills.
7. Motion guards.
8. `npm run lint`, `npm run build`, then §10.

---

## 10. Acceptance checks

Measure, do not eyeball. Method and environment traps: `docs/folder-stack-mechanics.md` §9.

1. **Ground matches.** `.paper-page::before` computes the same `background-image`
   as on `/`, and the page composites to rgb(243.6), red minus blue 0.0.
2. **Gutter 40px**, 20px under 880px. All four `<hr class="rule">` are 1px at
   `--rule-ink` and span `viewportWidth - 80`.
3. **No `--border` and no `bg-card` survive:**
   ```js
   [...document.querySelectorAll('.paper-page *')]
     .filter(el => { const s = getComputedStyle(el);
       return s.borderTopColor === 'rgb(228, 228, 231)'
           || s.backgroundColor === 'rgb(255, 255, 255)'; })
     .map(el => el.className);   // must be []
   ```
4. **Accent count is exactly right.** Run the second audit in design system §8.
   At rest, with nothing hovered, `rgb(37, 99, 235)` must appear **only** as
   `::marker` colour. No dot, star, or pill may carry it:
   ```js
   [...document.querySelectorAll('.paper-page *')]
     .filter(el => { const s = getComputedStyle(el);
       return [s.color, s.backgroundColor, s.borderTopColor]
         .some(v => v === 'rgb(37, 99, 235)'); })
     .map(el => el.className);   // must be []
   ```
5. **Type roles.** `h1` and every `h2` resolve to Fraunces; bio paragraphs to
   Satoshi at 20px; every period, label and pill to IBM Plex Mono. Nothing
   resolves to Space Grotesk.
6. **Experience matches the homepage.** Compare computed values between
   `/about` and `/`: dot size 32px, dot border `--rule-ink`, spine gradient
   string, row grid `32px ...`, period colour `rgb(100, 116, 139)`. All must be
   identical strings.
7. **Measure caps hold.** Bio `max-width` 828px, points and highlights 66ch.
8. **Focus visible on every stop**, `2px solid rgb(37,99,235)` at 2px offset,
   measured with real Tab key dispatch, not `el.focus()`.
9. **No script fallback.** Serve the page and grep the HTML for
   `style="opacity:0"`; every class that carries it must be covered by the
   `@media (scripting: none)` rule, and computed `opacity` must be 1 with
   scripting off.
10. **Under 880px**: 20px gutter, timeline readable, pills wrap, no horizontal
    scroll.
