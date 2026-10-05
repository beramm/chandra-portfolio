# The paper design system

The homepage now has a settled visual language: a grid paper page, black
hairline surfaces, a four face type stack, and blue used only where something is
interactive. `/projects`, `/projects/[slug]` and `/about` still run on the older
generic Tailwind look and do not match it.

This document is the extracted, measured source of truth for that language. The
two page specs depend on it:

- `docs/projects-page-spec.md`
- `docs/about-page-spec.md`

Everything below was read out of the shipped code or measured from a 2x render
of the production build, not eyeballed. Where a number is load bearing it says
so. Companion docs: `docs/homepage-redesign-spec.md` (what the homepage is) and
`docs/folder-stack-mechanics.md` (how the stack works, and the traps).

---

## 1. What this covers, and what it deliberately does not

**In scope.** The page shell, palette, ink tokens, type roles, spacing rhythm,
surface treatment, the two button shapes, colour discipline, motion, and focus.
These should be identical on every public page.

**Out of scope, on purpose.** The folder stack itself. Its sticky machinery,
the shared `top: 96px`, the `translateY(--i * 17px)` stagger, the flow spacer
and the tab geometry are homepage furniture. Do not port any of it to
`/projects`. `docs/folder-stack-mechanics.md` §10 lists those values precisely
so they stay where they are. A grid of project cards is a grid, not a stack.

**Also out of scope.** Admin (`/admin/*`) keeps the plain Tailwind look. It is a
private tool, not portfolio surface, and giving it paper texture would only slow
down the person using it.

---

## 2. The page shell

Every public page wraps its content in `.paper-page`. The texture lives on a
fixed pseudo element, never on the scrolling element itself.

```css
.paper-page {
  --rule-ink: color-mix(in srgb, var(--foreground) 28%, transparent);
  --spine-ink: color-mix(in srgb, var(--foreground) 42%, transparent);

  position: relative;
  background-color: var(--background);
  font-family: var(--font-archivo), system-ui, sans-serif;
}

.paper-page::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.5)),
    url("/textures/grid-paper.webp");
  background-size: cover, cover;
  background-position: center top, center top;
  background-repeat: no-repeat, no-repeat;
  transform: translateZ(0);
}

.paper-page > * {
  position: relative;
  z-index: 1;
}
```

Three things here are load bearing:

| Value | Why |
| --- | --- |
| the texture is on `::before`, not `.paper-page` | `background-attachment: fixed` on a scrolling element cannot be composited, so the browser repaints the full page texture every scroll frame. That was the jitter bug. A `position: fixed` layer gets its own compositor layer instead. |
| `transform: translateZ(0)` | promotes that layer so scrolling never repaints it |
| the wash is a gradient layer, not `opacity` on the element | `opacity` would wash the texture twice |

Measured result: the page composites neutral, red minus blue **0.0**, with the
grid present rather than flat. The absolute value depends on where you sample,
because the texture is a photograph of grid paper, not a flat fill. Sampled in
the left page gutter (x 4-36, y 200-860, 1440x900, 1x) the four public routes
measure identically:

| Route | Ground | red minus blue | grain sd |
| --- | --- | --- | --- |
| `/` | 245.8 | 0.0 | 2.52 |
| `/projects` | 246.3 | 0.0 | 2.11 |
| `/about` | 246.3 | 0.0 | 2.11 |
| `/projects/[slug]` | 246.3 | 0.0 | 2.11 |

`/` reads 0.5 darker only because `.folder`'s box shadow reaches into that
gutter. The 243.6 quoted previously came from a 2x render of a different band;
what matters, and what the page specs should check, is that the four routes
agree and that red minus blue is 0.0.

### Where this lives now

**Done.** `app/paper.css` holds the shell, and `app/layout.tsx` imports it, so
every public route gets it. It carries more than this section originally listed,
because the chrome went site wide at the same time (§13):

| In `app/paper.css` | Why |
| --- | --- |
| `.paper-page`, `::before`, `> *`, heading and link resets | the shell |
| `.rule`, `.sec-head`, `.sec-eyebrow` | shared rhythm |
| `.cta`, `.btn` | the two button shapes |
| `.topbar` and everything under it, plus `@keyframes font-cycle` | the navbar renders on every public route now, so its CSS cannot live in a page-scoped file |
| `.contacts` and the `.foot-*` family | same, for the footer |
| the `.flow` spine (§9a) | three timelines share it |

`app/home.css` keeps only the intro, the case row and the folder stack.
`app/projects.css` and `app/about.css` hold their own page rhythm and are
imported by those pages.

The shell reset is `.paper-page h1, h2, h3, h4`, specificity **(0,1,1)**. A
component rule that wants a different face has to match or beat that. A bare
single-class rule does not: `.proj-name { font-family: archivo }` on the
homepage is (0,1,0) and loses, so the folder card titles have always rendered as
Fraunces despite the declaration. `/projects` and `/about` avoid the trap by
qualifying: `.paper-page .px-title`, `.paper-page .about-skill-label`. Left as
is on the homepage rather than changing shipped output in a presentation pass,
but §4's "Card title, Archivo 600" describes the intent, not the render.

This is the documented exception to the Tailwind only rule in CLAUDE.md, same as
the homepage. `docs/homepage-redesign-spec.md` §8 records why. Simple layout on
these pages can still be Tailwind utilities; the shell and the shared components
should not be.

---

## 3. Palette

Reuse `app/globals.css`. Do not introduce a new palette.

| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#fafafa` | page ground under the texture |
| `--foreground` | `#09090b` | body text, and every hairline that should read as a drawn line |
| `--muted-foreground` | `#64748b` | secondary text: dates, meta, descriptions, labels |
| `--muted` | `#e8ecf0` | quiet fills, e.g. footer button backgrounds |
| `--border` | `#e4e4e7` | **avoid on paper.** See below. |
| `--accent` | `#2563eb` | interactive blue, nothing else |
| `--on-accent` | `#ffffff` | text on accent |
| `--rule-ink` | 28% of `--foreground` | dividers, quiet outlines |
| `--spine-ink` | 42% of `--foreground` | dashed spines, which read lighter than a solid line of the same value |

The site is **light only**. There is no toggle and no `.dark` rule; `:root` sets
`color-scheme: light`. Do not add `dark:` variants.

### Why `--border` is effectively banned on paper

Measured against the composited page:

| Colour | Contrast vs page |
| --- | --- |
| `--border` `#e4e4e7` | **1.15:1** |
| `--rule-ink` (28%) | **1.92:1** |
| `--spine-ink` (42%) | **2.85:1** |
| `--foreground` `#09090b` | **18.03:1** |

`--border` was tuned for a flat white card, not for a textured page. At 1.15:1 it
disappears into the grain, which is exactly why the homepage dividers looked
missing before they were moved to `--rule-ink`. Every `border-border` on
`/projects` and `/about` had this problem, and all of them are now gone.

Two `--border` uses inside the homepage itself were missed when this was written
and have also been moved to `--rule-ink`: `.avatar`'s ring and `.proj-thumb`'s
outline. Both sat inside `.paper-page`, so the "no `--border` survives" audit
in the page specs would have failed on the homepage as well as on the new pages.

Rule of thumb: **structural outline gets `--foreground`, quiet separator gets
`--rule-ink`.** Nothing on paper uses `--border`.

---

## 4. Type

Four faces, each with one job. All are already wired as CSS variables in
`app/layout.tsx`; no new font loading is needed.

| Face | Variable | Job |
| --- | --- | --- |
| Fraunces | `--font-fraunces` | display: page and section headings, the monogram, italic accents. `font-weight: 480`. |
| Archivo | `--font-archivo` | body and UI default, and bold titles inside cards |
| Satoshi | `--font-satoshi` | the long intro paragraph only, at 20px |
| IBM Plex Mono | `--font-plex-mono` | labels: tags, dates, years, nav, buttons, eyebrows, counts |

The mono face is what makes the aesthetic read as "editorial spec sheet" rather
than "generic portfolio". Anything that is a label rather than a sentence should
be mono, small, with positive letter spacing.

### The scale, as shipped

| Role | Size | Face | Notes |
| --- | --- | --- | --- |
| Footer display heading | `clamp(32px, 4.6vw, 56px)` | Archivo 600 | the biggest thing on the page |
| Section heading | `clamp(28px, 3.4vw, 42px)` | Fraunces 480 | e.g. "My experience so far." |
| Card title | `clamp(22px, 2.4vw, 30px)` | Archivo 600 | `line-height: 1.1`, `letter-spacing: -0.005em` |
| Lead paragraph | 20px / 1.5 | Satoshi | `max-width: 828px` |
| Row title | 19px | Archivo 600 | |
| Body / description | 15px / 1.6 | Archivo | `max-width: 42ch` in cards |
| Small body | 14.5px / 1.6 | Archivo | list points, `max-width: 66ch` |
| Tab label | 14px | Mono, `0.03em` | |
| Nav link | 13px | Mono, `0.02em` | |
| Button | 12.5px | Mono, `0.02em` to `0.03em` | |
| Meta / tag / date | 12px | Mono, `0.02em` | `--muted-foreground` |

Two measure caps worth keeping: **42ch** for descriptions beside an image, and
**66ch** for prose in a full width column. `text-wrap: pretty` on prose blocks
and `text-wrap: balance` on headings are already applied via `.paper-page`.

`font-heading` in Tailwind currently maps to **Space Grotesk**, which is not part
of this system. Both page specs replace it.

---

## 5. Spacing and rhythm

| Value | Desktop | Under 880px |
| --- | --- | --- |
| Page gutter | **40px** | **20px** |
| Section vertical padding | 64px top | 48px top |
| Divider margin | `0 40px` | `0 20px` |

**880px is the only breakpoint.** The homepage has exactly one. Adding more to
the other pages would desynchronise them; if a layout needs to reflow earlier,
prefer intrinsic sizing (`minmax()`, `flex-wrap`, `clamp()`) over a new
breakpoint.

The gutter is the most visible mismatch today: `/projects` and `/about` use
Tailwind `px-4`, which is 16px, and a centred `max-w-5xl`. The paper pages run
edge to edge at a 40px gutter with no centring container, which is what makes the
full width dividers reach across the page.

### Dividers

```css
.rule {
  border: none;
  border-top: 1px solid var(--rule-ink);
  margin: 0 40px;
}
```

Used as `<hr className="rule" />` between top level sections. One before each
major section change, not between every block.

> **Trap, learned the hard way.** A divider that follows a section containing
> transformed or sticky children can end up drawn *underneath* the last child
> even though its z-order is correct. On the homepage the stagger transform put
> card 4 fifty one pixels below its container, so the divider landed on the card
> face and read as a stray line. `docs/folder-stack-mechanics.md` §12 has the
> full write up. Neither `/projects` nor `/about` uses transforms at that scale,
> so this should not recur, but if a divider ever "goes missing", measure its
> position against the previous section's *rendered* bottom before assuming it
> is a colour problem.

---

## 6. Surfaces

The homepage card is the reference surface.

```css
.folder {
  background-image: url("/textures/rice-paper.webp");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;   /* only valid inside a transformed ancestor */
  border: 1px solid var(--foreground);
  border-radius: 14px;
  box-shadow: 0 24px 48px -28px rgba(0, 0, 0, 0.35);
}
```

Ingredients worth reusing, and the caveats:

- **Rice paper texture.** `rice-paper.webp` measures avg RGB
  (244.8, 242.8, 239.6), red minus blue 5, which is invisibly warm. It needs no
  white wash; the homepage deleted the one it used to have.
- **Black hairline at `--foreground`.** This is the single biggest reason the
  homepage reads crisp and the other pages read washed out.
- **14px radius** for surfaces. 8px for small controls, 999px for pill buttons.
- **`background-attachment: fixed` does not transfer.** It is only free on the
  homepage because `.folder` has a `transform`, which makes it a containing
  block, so the texture resolves against the card rather than the viewport. On a
  plain, untransformed card it anchors to the viewport and the texture will slide
  under the card as you scroll. **Use `background-attachment: scroll` (the
  default) on any card that is not transformed.** This is the single easiest
  thing to get wrong when porting the card.

  Measured on `.px-card`, comparing a card-relative crop at scrollY 0 against
  scrollY 250: max channel difference **2**, mean **0.0014**, confined to the
  three rows of border antialiasing. Forcing `background-attachment: fixed` on
  the same card raises that to max **22**, mean **1.92**, across the whole crop.
  The test is sensitive; the shipped card does not slide.
- **Thumbnail ratio is 4 / 3 everywhere, and it is now declared on both pages.**
  `.proj-thumb` used to stretch to the card, so its height was pinned at 544px
  while its width floated with the column: the frame measured **0.755:1 at a
  900px viewport and 2.586:1 at 2560px**. There was no ratio to design artwork
  against, and `cover` cropped every image by a different amount at every width.
  It now declares `aspect-ratio: 4 / 3` with `width: 100%` and
  `max-width: calc(544px * 4 / 3)`, where 544px is the card's measured visual
  area (the 640px card less the case row and the 32px bottom padding). Capping
  the width means the 4/3 box never asks for more height than the card has, so
  `.proj-visual` centres it (`align-items: center`, not `stretch`) and the ratio
  holds at every width. `/projects` `.px-thumb` declares the same `4 / 3`.
  `docs/projects-page-spec.md` §2 says 16 / 10; superseded.

### Artwork target

One asset serves both pages. Measured maxima, CSS px:

| Frame | Max render | Where |
| --- | --- | --- |
| homepage `.proj-thumb` | **725 x 544** | any viewport >= 1440; 639 x 479 at 1280, 411 x 308 at 900 |
| `/projects` `.px-thumb` | **501 x 376** | ~543px viewport (1 column); 489 x 367 at ~1085px; 320 x 240 at 1440 |

The homepage binds. At DPR 2 that is 1450 x 1088, so **export cover art at
1600 x 1200 (4:3)**: 2x on the homepage with headroom, better than 3x on a
`/projects` card. Exactly 4/3 means zero letterbox and zero crop, since the art
and the frame agree. Anything off-ratio still will not crop, it letterboxes.
- **`/projects` thumbnails use `object-fit: contain`, not `cover`.** Every cover
  image in the library is wider than 4/3 (measured 1.41 to 1.99), so `cover`
  crops the sides and discards 5.7% of the width on the mildest image and 32.9%
  on the worst. No `object-position` value recovers any of it; it only picks
  which slice is lost, and on a screenshot that slice is usually the wordmark.
  Contained, nothing is cropped and the letterbox band (7px to 39px per side at
  a 320x240 frame) reads as margin around a plate, which is what the hairline
  top and bottom edges already imply. The homepage `.folder` thumb still uses
  `cover`, and crops the same images by the same amounts; it is a hero surface
  where filling the frame is the point, but if it ever reads badly the fix is
  the same one line.
- **The `/projects` index card is not a surface at all any more.** It was built
  as a quieter `.folder` (rice paper, 1px `--foreground`, 14px radius, case
  row), per `docs/projects-page-spec.md` §2. That has been replaced: the image
  is now a plate sitting directly on the page paper with an 8px radius and no
  border or fill, the caption below it carries a Fraunces italic title with the
  types inline as mono tags, and the only surface is a
  `color-mix(in srgb, var(--muted) 55%, transparent)` panel with a 14px radius
  that fades in behind the whole item on hover. Dropping the frame is also what
  makes `object-fit: contain` invisible: an off-ratio poster now letterboxes
  against the page rather than against a visible box. The spec's boxed card,
  its case row and its tech pills are superseded.
- **The shadow is very soft** (`-28px` spread pulls it in). It reads as lift, not
  as a drop shadow. Keep it subtle or drop it entirely on smaller cards.

---

## 7. Controls

Exactly two button shapes. Do not invent a third.

**Primary, `.cta`.** Solid blue pill, used for the one action that matters on the
page.

```css
.cta {
  font-family: var(--font-plex-mono), monospace;
  font-size: 12.5px;
  letter-spacing: 0.03em;
  background: var(--accent);
  color: var(--on-accent);
  padding: 10px 18px;
  border-radius: 8px;
}
```

White on `#2563eb` measures **5.17:1**, which passes AA at this size.

**Secondary, `.btn`.** Outlined pill that fills with accent on hover.

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-plex-mono), monospace;
  font-size: 12.5px;
  letter-spacing: 0.02em;
  padding: 11px 18px;
  border-radius: 999px;
  border: 1px solid var(--foreground);
  background: transparent;
  color: var(--foreground);
}
.btn:hover { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
```

### The link colour trap

`app/home.css` resets link colour with a zero specificity selector:

```css
:where(.paper-page) :where(a) { color: inherit; text-decoration: none; }
```

Written as `.paper-page a` it has specificity (0,1,1) and silently beats every
single class component rule, which is what rendered the CV button as black text
on a black pill. **Keep the `:where()` form.** Any new link styling on the paper
pages must be a class rule, and it will win.

---

## 8. Colour discipline

This is the rule that keeps the pages from drifting.

**Blue appears only on things you can interact with, plus list markers.**
Specifically: the primary CTA fill, link and button hover states, `::marker` on
bulleted lists, and the hovered timeline dot. That is the whole list.

Everything else is neutral. Text is `--foreground` or `--muted-foreground`.
Dates, tags, meta, eyebrows and counts are `--muted-foreground`, never accent.
The homepage originally coloured experience dates in accent and they read as
broken links, which is why they were changed.

Two current violations to fix, both listed in the About spec: the `★` bullets in
Highlights are accent, and the Experience timeline dots are solid accent.

### The audits

Run both after any colour change. Both must come back empty or neutral.

```js
// no text may read warm
[...document.querySelectorAll('.paper-page *')]
  .filter(el => { const m = getComputedStyle(el).color.match(/[\d.]+/g);
                  return m && m[0] - m[2] > 6 && el.textContent.trim(); })
  .map(el => el.className);            // must be []
```

```js
// every non-neutral colour in use; expect only --muted-foreground and --accent
const seen = {};
[...document.querySelectorAll('.paper-page *')].forEach(el => {
  const s = getComputedStyle(el);
  [s.color, s.backgroundColor, s.borderTopColor].forEach(v => {
    const m = v.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] === 0)) return;
    const [r, g, b] = m.map(Number);
    if (Math.max(r, g, b) - Math.min(r, g, b) <= 8) return;
    seen[v] = (seen[v] || 0) + 1;
  });
});
seen;   // expect rgb(100,116,139) and rgb(37,99,235) only
```

`rgb(100, 116, 139)` is `--muted-foreground`, a slate grey. It is cool, not warm,
and it is the site wide token, so it is expected in that output.

**One accent element is expected on every public route at rest**: the navbar's
`Download CV` `.cta`. It is the primary action and it is now site wide chrome
(§13), so `rgb(37, 99, 235)` appears exactly once in the second audit on `/`,
`/projects`, `/about` and `/projects/[slug]`. `docs/about-page-spec.md` §10
check 4 was written before the chrome was unified and asks for an empty list;
read it as "empty apart from the navbar CTA".

---

## 9. Motion

Two components already exist and both should be reused rather than reimplemented:

- `components/motion/Reveal.tsx` wraps children in a `motion.div`.
- `components/home/RevealItem.tsx` animates a `motion.li` directly, for when an
  extra wrapper would break a grid or a list.

Both do the same thing: fade and rise 24px, `duration: 0.5`, `ease: "easeOut"`,
`viewport: { once: true, margin: "-80px" }`, guarded by `useReducedMotion`.
Stagger with `delay={Math.min(i * 0.06, 0.3)}`; the cap stops the last row
lagging when a list grows.

> **Required with every `Reveal`.** Framer's SSR pass writes the `initial` state
> into the markup as `style="opacity:0;transform:translateY(24px)"`. With
> scripting off, nothing ever animates it back and the content is invisible.
> `app/home.css` fixes this for the timeline and the same guard must cover any
> new revealed block:
>
> ```css
> @media (scripting: none) {
>   .exp-item { opacity: 1 !important; transform: none !important; }
> }
> ```
>
> `/projects` and `/about` already use `Reveal` heavily today and **already have
> this bug**. Both specs treat fixing it as required, not optional.

Respect `prefers-reduced-motion` for anything else you add. `app/globals.css`
already collapses durations globally.

---

## 9a. The flow spine

Three lists on the site render the same shape of data: the homepage experience
timeline, `/about` Experience and Education, and `/projects/[slug]` milestones.
They share one block in `app/paper.css` rather than three copies, which is how
they used to drift.

```
<ol class="flow">
  <li class="flow-item">          grid 32px 1fr, gap 20px, padding 22px 0
    <span class="flow-dot">01     32px circle, --background fill,
                                  1px --rule-ink, mono 11px --muted-foreground
    <div>
      <div class="flow-body">     flex, baseline, space-between
        <div class="flow-role">   h3 Archivo 600 19px + .flow-org mono 12.5px
        <span class="flow-period">mono 12px --muted-foreground
      <ul class="flow-points">    14.5px / 1.6, max-width 66ch, ::marker accent
```

`.flow::before` is the dashed spine: 1px wide, `left: 15px`, inset 10px top and
bottom, `repeating-linear-gradient(0deg, var(--spine-ink) 0 6px, transparent 6px 12px)`.

`.flow-item:hover .flow-dot` tints to accent with `scale(1.08) rotate(-6deg)`.
That hover is the **only** accent the block ever carries; dots, periods and
organisations are all neutral at rest.

The `@media (scripting: none)` guard for `.flow-item` lives with the block, so
any list that adopts `.flow` inherits the no-script fallback for free. Rows must
be `RevealItem`, not `Reveal`: a `motion.div` between the `<ol>` and its rows
collapses the row grid.

Verified identical across `/`, `/about` and `/projects/[slug]`: dot 32x32,
dot border `color(srgb 0.0352941 0.0352941 0.0431373 / 0.28)`, row grid
`32px 1fr`, period `rgb(100, 116, 139)`, and the same spine gradient string.

Under 880px `.flow-org` and `.flow-period` drop their `white-space: nowrap`.
With it, "Bangkit Academy (Google, Tokopedia, Gojek & Traveloka)" pushed the
homepage 102px past a 375px viewport.

---

## 10. Accessibility floor

Non negotiable, and all of it currently passes on the homepage:

- **Focus.** `:focus-visible` gives `outline: 2px solid var(--accent)` at
  `outline-offset: 2px`. Measured on all 16 homepage tab stops. Never remove it.
- **Contrast.** Body and secondary text against the composited page, not against
  `#ffffff`. `--muted-foreground` on paper is fine; anything lighter is not.
- **Hit targets.** Buttons are 10 to 11px vertical padding on a 12.5px mono face,
  which lands around 40px tall. Keep filter chips and tag pills at that height.
- **Order.** Headings descend properly, one `h1` per page.
- **Reduced motion and no script**, per §9.

---

## 11. Copy rules

These are content constraints, not styling, but they belong with the system
because they show up in every component that renders prose:

- **No em dashes in site copy.** Use commas or full stops. This applies to
  everything the visitor reads, including empty states and button labels.
- **Ink is neutral.** Never warm or brown tinted text. §8's first audit enforces
  it.
- Sentence case for headings, not Title Case. "My experience so far." is the
  house voice.
- Labels are terse and mono. "Case 1 - 4", "AI/ML", "Aug to Dec 2023".

---

## 12. Porting checklist

Apply to any page being brought onto the system:

1. Wrap in `.paper-page`; delete the centred `max-w-*` container.
2. Move to the 40px / 20px gutter.
3. Replace `font-heading` (Space Grotesk) with Fraunces for headings.
4. Convert every label, date, tag and count to mono at 12 to 13px.
5. Replace every `border-border` with `--foreground` for structure or
   `--rule-ink` for separation.
6. Replace ad hoc buttons with `.cta` and `.btn`.
7. Strip accent from anything non interactive.
8. Add `<hr className="rule" />` between top level sections.
9. Add the `@media (scripting: none)` guard for every revealed block.
10. Run both §8 audits, then the acceptance checks in the page's own spec.

One extra item learned porting `/projects` and `/about`: any component rule that
sets a heading's face must be qualified with `.paper-page`, because the shell's
own heading reset is (0,1,1) and a bare single-class rule loses to it silently.
See §2, "Where this lives now".

---

## 13. Chrome: one nav and one footer, site wide

> **Status: built.** The decision below stands; what was actually implemented is
> recorded at the end of this section.

**`/projects` and `/about` used to render a completely different chrome from
the homepage,** and no amount of body styling will hide that.

`components/Nav.tsx` was a bordered, `backdrop-blur`, `max-w-5xl` header that
returned `null` on `/`. `components/Footer.tsx` was a `border-t` strip that did
the same. The homepage instead ships `components/home/HomeNav.tsx` (transparent,
sticky, `z-index: 20`, identity block that collapses past 40px of scroll, mono
nav links with the font cycle hover) and `components/home/Contacts.tsx`.

So a visitor moving from `/` to `/projects` sees the header change shape,
typeface and colour. That is the single most jarring inconsistency on the site,
and it is bigger than any individual page fix.

**Recommendation: promote `HomeNav` and `Contacts` to site wide, and delete
`Nav.tsx` and `Footer.tsx`.** `HomeNav` needs an `active` state for the current
route and a `Home` link, both small additions. `Contacts` is already
route agnostic.

### Resolved: unified, and this is what was built

`HomeNav` and `Contacts` are the chrome on every public route. `Nav.tsx` and
`Footer.tsx` are deleted.

**`components/PaperShell.tsx`** (client, for `usePathname` only) is the whole
mechanism. `app/layout.tsx` renders it around `children`:

```
<PaperShell cvUrl={cv?.url ?? null} footer={<Contacts cvUrl={...} />}>
  {children}
</PaperShell>
```

and PaperShell renders, for a public route:

```
<div class="paper-page flex-1">
  <HomeNav cvUrl>
  <div id="main">{children}</div>
  {footer}
</div>
```

On `/admin/*` it renders `<div id="main" class="flex-1">{children}</div>` and
nothing else, so admin keeps the plain Tailwind look and never loads the
texture.

Notes on the choices inside that, since none of them are obvious from the shape:

- **The shell moved into the layout, not just the nav.** Every public page now
  returns a fragment of sections and `<hr class="rule">`, and `app/page.tsx`
  lost its own `.paper-page` wrapper along with its `HomeNav` and `Contacts`.
  The alternative, leaving the shell per page and hoisting only the chrome, puts
  `.contacts` outside `.paper-page`, where it is a static element competing with
  a `position: fixed; z-index: 0` texture layer, and loses to it. It would also
  drop the chrome out of scope of the `:where(.paper-page) :where(a)` reset, so
  the footer email link would render as a default blue underlined link. The
  selector was widened to `:where(.paper-page, .topbar, .contacts)` anyway, as
  defence, but the shell placement is what actually keeps this correct.
- **`#main` is now a direct child of `.paper-page`**, so `.paper-page > *` gives
  it `position: relative; z-index: 1` and it becomes a stacking context holding
  all page content. The navbar's `z-index: 20` is a sibling of it, so the bar
  still paints over the folder cards. Re-measured: nav top 0, `z-index` 20,
  card 4 still pins at 147, the 17px step holds, tab gaps 10px, card 1's tab
  seam `dx: 0` / `overlap: 1`.
- **`HomeNav` is a Client Component now.** It needs `usePathname` for the active
  state. `ScrollHeader` is unchanged and still owns the 40px scroll class.
  `Contacts` stays a Server Component because it is passed to `PaperShell` as a
  prop rather than imported by it.
- **Active route is `aria-current="page"`**, drawn as a 22px `--foreground`
  underline via `::after` rather than `text-decoration`, so it clears the
  descenders and survives the font cycle on hover. Neutral, not accent: the link
  to the page you are already on is a state, not an action.
- **The `Home` link costs 32px of bar width**, which overflowed a 375px viewport
  on every route. Under 880px `.topnav a` drops its 84px fixed width (that width
  exists so the font cycle cannot resize the button, and there is no hover on
  touch), `.who-text` is hidden so the avatar alone carries the identity, and
  the CV button's label shortens to `CV`. Measured after: `scrollWidth` equals
  `innerWidth` at 375px on all four routes.

The rejected alternative, recorded so it is not relitigated: restyle `Nav` and
`Footer` into the paper language while keeping them as separate components. Less
risk, but a permanent duplication that would drift again.
