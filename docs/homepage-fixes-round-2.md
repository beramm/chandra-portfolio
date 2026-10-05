# Homepage fixes, round 2

> **Superseded in part.** This is the completed work order from that round, kept
> as a record. Since then the site has been made **light only**: the theme
> toggle, `next-themes`, and every `.dark` rule are gone. Item 6 (dark mode) and
> the dark-mode halves of items 1, 2, 5 and 9 no longer describe the code. See
> `docs/folder-stack-mechanics.md` §11 for what ships now.

Eleven items of feedback on the folder-stack homepage. Each entry below records
the diagnosed cause, the change, and how to check it.

Line numbers refer to `app/home.css` as of this writing. Verified causes are
marked **measured**; the rest are marked **to confirm**.

Three of these contradict things written in `docs/folder-stack-mechanics.md`.
Those are called out in [Doc corrections](#doc-corrections) at the end, and the
mechanics doc should be updated in the same pass.

---

## 1. Background jitters while scrolling

**Cause (measured).** `background-attachment: fixed` on `.paper-page:24`. A
viewport-anchored background cannot be composited, so the browser repaints the
full-page texture on every scroll frame. That is the jitter.

There are two other uses of `background-attachment: fixed`, on `.folder:319` and
`.folder-tab:372`. **Leave those alone.** Both sit inside `.folder`, which has a
`transform`, so their background resolves against the transformed card rather
than the viewport and never triggers a viewport repaint. They are also what
keeps the tab texture continuous with its card, since `.folder-tab` inherits
`background-image` from the card and both resolve against the same ancestor.
Removing them restarts the texture inside each tab and puts a visible seam at
the tab/card join, which matters more once the wash goes (item 2).

**Change.** Move the page texture off `.paper-page` and onto its already-fixed
`::before` layer. A `position: fixed` element gets its own compositor layer, so
it stays put without repainting.

```css
/* app/home.css:18 */
.paper-page {
  position: relative;
  background-color: var(--background);
  font-family: var(--font-archivo), system-ui, sans-serif;
  /* background-image / -size / -position / -repeat / -attachment all removed */
}

/* app/home.css:30 — texture and wash in one fixed layer */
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
  /* promote to its own layer so scrolling never repaints it */
  transform: translateZ(0);
}
```

The old rule set `opacity: .5` on a plain white `::before`. The wash is now the
first `linear-gradient` layer instead, so **do not** carry that `opacity` over,
or the texture gets washed twice.

**Check.** DevTools > Rendering > Paint flashing: scrolling the page should not
flash the background. See item 6 for the dark variant of this rule.

---

## 2. Remove the white wash on the cards

**Change.** Delete four rules:

- `.folder::before` (`:328`) and `.dark .folder::before` (`:339`)
- `.folder-tab::before` (`:389`) and `.dark .folder-tab::before` (`:399`)

Then delete the two rules that exist only to give those pseudo-elements the
right corner radius:

- `.folder-stack > .folder:first-child::before` — drop the `::before` half of
  the selector at `:404`, keep the `.folder:first-child` half
- `.folder-stack > .folder:first-child .folder-tab::before` (`:411`)

Keep `.folder > * { position: relative; z-index: 1 }`. It still does useful work
now that the card has a background image and no wash.

**Safe to do.** The rice-paper texture averages RGB (245, 243, 240): already
light, and near neutral (red minus blue is 5, invisible). Dropping the 60% white
wash makes the card slightly more contrasty, not dark and not brown.

**Knock-on.** `.folder-tab::before` carried a `z-index: -1` that mechanics §7
lists as load-bearing. That note only applies while the wash exists, so it goes
with it. Once the wash is gone, check the tab label still paints above the tab
texture; it should, since the texture is a background rather than a positioned
child.

---

## 3. Card 1's tab has no line down its left side

**Cause (measured).** `.folder-stack > .folder:first-child .folder-tab` at `:406`
sets `border-left: none`. The card's own left border starts at the card's top
edge, and the tab sits 45px above that, so along the tab's full height there is
no left border at all. That is the disconnect.

**Change.** Restore the border.

```css
/* app/home.css:406 */
.folder-stack > .folder:first-child .folder-tab {
  border-radius: 0 14px 0 0;
  /* border-left: none  <-- delete this line */
}
```

**This deliberately reverses mechanics §7.** That rule was written when the
hairline was `rgba(120,120,120,.4)`. Two semi-transparent borders overlapping
composited to a darker pixel, which read as a double line. The border is now
opaque (`--border` today, `--foreground` after item 5), and the tab overlaps the
card by exactly 1px vertically at the same x. Two opaque hairlines of the same
colour on the same pixel render as one. §7 already notes the opaque colour
removes this failure mode.

**Check.** Measure rather than eyeball, per mechanics §9:

```js
const tab = document.querySelector('.folder .folder-tab');
const card = document.querySelector('.folder');
const t = tab.getBoundingClientRect(), c = card.getBoundingClientRect();
({ left: t.left - c.left,        // must be 0
   overlap: t.bottom - c.top })  // must be 1
```

Then zoom the top-left corner and confirm one unbroken line, no step, no
doubled pixel.

---

## 4. Dividers are too faint

**Cause (measured).** `.rule` at `:69` uses `var(--border)`, which is `#e4e4e7`.
On a near-white paper background that is almost invisible.

**Change.** Add a dedicated token rather than redefining `--border`, which is
used site-wide and would leak into `/projects` and `/about`.

```css
/* app/home.css, in the .paper-page block */
.paper-page {
  --rule-ink: color-mix(in srgb, var(--foreground) 28%, transparent);
  --spine-ink: color-mix(in srgb, var(--foreground) 42%, transparent);
}

.rule {
  border: none;
  border-top: 1px solid var(--rule-ink);
  margin: 0 40px;
}
```

Because both derive from `--foreground`, they invert for free in dark mode.
Tune the percentages by eye; 28% is a starting point, not a measured value.

---

## 5. Card borders should be black

**Change.** Point `.folder:315` and `.folder-tab:367` at `--foreground` instead
of `--border`:

```css
.folder     { border: 1px solid var(--foreground); }
.folder-tab { border: 1px solid var(--foreground); border-bottom: none; }
```

In dark mode `--foreground` is `#fafafa`, so the border inverts to white. That
is the right behaviour for a card outline, but confirm it does not read as a
glowing box against the dark page. If it does, use
`color-mix(in srgb, var(--foreground) 70%, transparent)` in the `.dark` case
only.

Do this **after** item 3. A full-strength black border makes any seam at the
tab/card junction obvious, so it is a good check that item 3 actually landed.

---

## 6. Dark mode

**Cause (measured).** Dark mode is half-working, in three separate ways.

The tokens do flip correctly. With `localStorage.theme = 'dark'` the page
reports `--background: #09090b`, `--foreground: #fafafa`, `--accent: #3b82f6`,
and `body` background `rgb(9,9,11)`. So `next-themes`, the `.dark` class, and
the `.dark` rules in `app/home.css` all work. What is broken is what sits on
top of them:

1. **The page texture is a light image.** `grid-paper.webp` averages RGB
   (238,238,238). In dark mode it is still painted at full strength and merely
   covered by `#1b1712` at 82% opacity. The result is a washed warm brown page,
   not a dark one.
2. **The washes are warm.** `#1b1712` is the prototype's brown. It is used at
   `:40`, `:339` and `:399`. Two earlier passes were rejected for looking
   brownish.
3. **`.cta` is invisible in both themes.** See item 9; measured white-on-white in
   dark, black-on-black in light.

**Change.** Items 1, 2 and 9 already remove most of this. What remains is the
dark variant of the new fixed background layer, in neutral rather than brown:

```css
/* replaces .dark .paper-page::before at :40 */
.dark .paper-page::before {
  background-image:
    linear-gradient(rgba(9, 9, 11, 0.92), rgba(9, 9, 11, 0.92)),
    url("/textures/grid-paper.webp");
}
```

`#09090b` at 92% keeps a hint of grid without the brown cast. The card texture
needs the same treatment, and since item 2 removes the card wash entirely, use
`background-blend-mode` on the card itself rather than a new overlay:

```css
.dark .folder,
.dark .folder-tab {
  background-color: #09090b;
  background-blend-mode: multiply;
}
```

**Check.** Toggle with the navbar button and confirm: page reads near-black, not
brown; card texture is visible but dark; every text colour is neutral (see the
audit snippet below); the CV button is legible.

```js
// no text should come back warm
[...document.querySelectorAll('.paper-page *')]
  .filter(el => { const m = getComputedStyle(el).color.match(/\d+/g);
                  return m && m[0] - m[2] > 6 && el.textContent.trim(); })
  .map(el => el.className);   // must be []
```

---

## 7. Missing divider before the timeline, and drop the "Timeline" label

**Divider, to confirm.** All three `<hr class="rule">` elements are present in
the DOM, including the one between `<FolderStack>` and `<ExperienceTimeline>` in
`app/page.tsx`. All three compute `border-top-color: rgb(228,228,231)`. So the
most likely explanation is that it is drawn but invisible, which item 4 fixes.

Re-check after item 4. If it is still not visible, the next suspect is z-order
against the pinned cards: `.paper-page > *` gives every direct child
`position: relative; z-index: 1`, and the `<hr>` is a later sibling than
`.folder-stack`, so it should paint above. Measure its position before assuming
it is missing:

```js
[...document.querySelectorAll('hr.rule')]
  .map(h => Math.round(h.getBoundingClientRect().top + window.scrollY))
```

**Label.** In `components/home/ExperienceTimeline.tsx`, delete the eyebrow:

```jsx
<div className="exp-head">
  <div className="eyebrow">Timeline</div>   {/* delete this line */}
  <h2>My experience so far.</h2>
</div>
```

Then delete the now-unused `.eyebrow` rule at `app/home.css:543`. Consider
reducing `.exp-head { margin-bottom: 44px }`, which was spaced for two lines.

---

## 8. Experience dates look clickable

**Cause (measured).** `.exp-period:639` is `color: var(--accent)`, the same blue
as the links.

**Change.**

```css
.exp-period { color: var(--muted-foreground); }
```

Blue then appears only on links, list markers, and the hovered dot, which is
what spec §4 asks for. The `.eyebrow` rule was the other non-link use of accent
and it goes away in item 7.

---

## 9. Download CV button is a black block with no visible text

**Cause (measured).** A specificity bug, and it hits more than the CV button.

`.paper-page a { color: inherit }` at `:64` has specificity (0,1,1). `.cta` at
`:232` has (0,1,0). The reset wins, so the CTA's `color: var(--background)` never
applies and the label inherits `--foreground`: black text on a black pill in
light mode, and white on white in dark mode. Both confirmed by measurement.

`.btn` (0,1,0) loses the same way. It currently looks right only because
`inherit` happens to resolve to the same colour it wanted.

**Change.** Two parts. First neutralise the reset so it stops beating single-class
rules:

```css
/* app/home.css:64 */
:where(.paper-page) :where(a) {
  color: inherit;
  text-decoration: none;
}
```

`:where()` contributes zero specificity, so the reset drops to (0,0,0) and any
component rule beats it.

Second, make the button blue as requested:

```css
/* app/home.css:232 */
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

`--on-accent` is `#ffffff` in both themes, and `--accent` is `#2563eb` light /
`#3b82f6` dark. White on `#2563eb` is 5.17:1, which passes AA for this size.

**Check.**

```js
const cta = document.querySelector('.cta');
[getComputedStyle(cta).color, getComputedStyle(cta).backgroundColor]
// expect ["rgb(255, 255, 255)", "rgb(37, 99, 235)"], and the two must differ
```

Do this in both themes. Also re-check `.btn` and `.foot-links .btn`, since the
`:where()` change alters which rule wins for every link on the page.

---

## 10. The dashed spine between experience entries is too faint

**Cause (measured).** `.exp-flow::before:563` builds its dashes from
`var(--border)` (`#e4e4e7`). Dashes read lighter than a solid line of the same
colour, so it needs more contrast than the dividers, not the same amount.

**Change.** Use the second token from item 4:

```css
.exp-flow::before {
  background: repeating-linear-gradient(
    0deg,
    var(--spine-ink) 0 6px,
    transparent 6px 12px
  );
}
```

While here, `.exp-dot:585` also uses `border: 1px solid var(--border)` and will
look detached from a darker spine. Move it to `var(--rule-ink)`.

---

## 11. Animate the experience section on scroll into view

**Change.** `components/motion/Reveal.tsx` already does fade-and-rise with
`whileInView`, `once: true`, and a `useReducedMotion` guard. It cannot be used
directly here: `.exp-item` is a CSS grid whose two children are the dot and the
body, so wrapping them in `Reveal`'s `<motion.div>` collapses the grid.

Add a sibling that animates the `<li>` itself:

```tsx
// components/home/RevealItem.tsx
"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Reveal, but as the list item itself, so `.exp-item`'s grid survives. */
export default function RevealItem({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.li
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.li>
  );
}
```

Then in `ExperienceTimeline.tsx`, swap `<li className="exp-item">` for
`<RevealItem className="exp-item" delay={Math.min(i * 0.06, 0.3)}>`. The cap
keeps the last row from lagging if entries are ever added.

`ExperienceTimeline` stays a Server Component; only the leaf becomes client.
Rows must remain readable with JS disabled, so confirm `whileInView` leaves
them visible rather than stuck at `opacity: 0`.

---

## Doc corrections

Three items above contradict `docs/folder-stack-mechanics.md`. Update it in the
same pass so the next reader is not misled:

- **§7 and §10** say card 1's tab must drop `border-left`. Item 3 restores it.
  The double-line problem was specific to the semi-transparent
  `rgba(120,120,120,.4)` hairline and does not occur with an opaque border.
- **§7** lists `.folder-tab::before { z-index: -1 }` as load-bearing. Item 2
  deletes that pseudo-element, so the note no longer applies.
- **§3** says `background-attachment: fixed` on the card is acceptable. Still
  true, and item 1 explains why it must stay on `.folder` and `.folder-tab`
  while coming off `.paper-page`. Worth recording so nobody removes all three at
  once.

Two corrections from the first round are still outstanding and unrelated to this
feedback: **§4**'s claim that container `padding-bottom` provides sticky room
(it does not; the code uses a flow spacer), and **§8**'s tab formula
(`100% / N` should be `80% / N`).

---

## Order of work

1. Items 4 and 10 first: they change tokens that later items reference.
2. Item 9 next: the `:where()` change alters link colour resolution page-wide,
   so everything after it is measured against the corrected cascade.
3. Items 1, 2, 5, 6 together: all touch the card and page paint, and item 6's
   result depends on 1 and 2.
4. Item 3, then re-measure the tab seam. Item 5's black border makes any
   remaining seam obvious.
5. Items 7, 8, 11: independent, any order.
6. `npm run lint` and `npm run build`, then re-run the acceptance checks in
   `docs/homepage-redesign-spec.md` §9. Items 2, 3 and 5 all touch check 4
   (card 1's tab meets its card with one unbroken line), and item 6 touches
   check 6 (neutral text, blue as the only accent).
