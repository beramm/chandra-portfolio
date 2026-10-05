# Folder stack: mechanics and gotchas

Everything here was arrived at by measurement, not by eye. Several values look
arbitrary and are not. Read before changing any number in this section.

Companion doc: `docs/homepage-redesign-spec.md`.

---

## 1. The effect

Four project cards, each shaped like a paper folder with a tab poking above its
top edge. Scrolling pins each card near the top of the viewport; the next card
rises and covers it, leaving only a thin rim and the tab visible. Tabs sit in a
row across the top so all four stay readable while stacked.

---

## 2. Reference CSS

```css
.folder-stack {
  position: relative;
  padding: 0 40px;
  /* bottom margin clears the stagger overhang, see §12 */
  margin: 80px 0 calc(80px + (var(--n) - 1) * 17px);
}

/* card N's sticky room, as a flow spacer rather than padding, see §4 */
.folder-stack::after { content: ""; display: block; height: 120px; }

.folder {
  position: sticky;
  top: 96px;                                    /* SAME for every card, see §3 */
  transform: translateY(calc(var(--i) * 17px)); /* the visual stagger */
  height: 640px;
  background-image: url("/textures/rice-paper.webp");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;                 /* must stay, see §3 */
  border: 1px solid var(--foreground);          /* opaque, see §7 */
  border-radius: 14px;
  box-shadow: 0 24px 48px -28px rgba(0,0,0,.35);
  display: flex;
  flex-direction: column;
}

.folder > * { position: relative; z-index: 1; }

/* card 1 only: its tab supplies the top-left corner, see §5 */
.folder-stack > .folder:first-child { border-radius: 0 14px 14px 14px; }

.folder-tab {
  --tab-step: calc(80% / var(--n));             /* see §8 for the 80%, not 100% */
  position: absolute;
  top: -45px;                                  /* see §6 for the -1 / -45 pair */
  left: calc(-1px + var(--i) * var(--tab-step));
  height: 45px;
  width: calc(var(--tab-step) - 10px);         /* 10px gap between tabs */
  background-image: inherit;
  background-size: cover;
  background-position: center;
  background-attachment: fixed;                 /* must stay, see §3 */
  border: 1px solid var(--foreground);
  border-bottom: none;
  border-radius: 14px 14px 0 0;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  font: 14px "IBM Plex Mono", monospace;
  letter-spacing: .03em;
  color: var(--foreground);
  white-space: nowrap;
}

@media (max-width: 880px) {
  .folder-stack { padding: 0 20px; margin-bottom: 40px; }  /* no stagger to clear */
  .folder { height: auto; position: relative; top: 0 !important; transform: none !important; }
  .folder-tab { display: none; }
}
```

Each card also needs, inline from the server:
`style={{ "--i": i, "--n": total, zIndex: i + 1 }}`, and `.folder-stack`
itself needs `style={{ "--n": total }}` for its bottom margin (§12) so later cards paint over
earlier ones and the tab row divides by the real card count (§8).

There is no wash pseudo-element on either the card or the tab. Both were
deleted: the rice-paper texture measures avg RGB (244.8, 242.8, 239.6), which
is already light and near neutral (red minus blue is 5), so it needs no white
wash to read as paper.

---

## 3. All cards share `top: 96px`; the stagger is a transform

This is the single most important rule here.

The obvious approach is a per-card pin: `top: calc(96px + var(--i) * 17px)`.
It looks right until you scroll to the end of the stack, and then card 4's gap
visibly collapses (measured: 15px down to about 4px) before the stack leaves.

Why: a sticky element unpins when its pinned box reaches the bottom of its
containing block. For card `i` that happens at

```
scrollY > containingBlockBottom - cardHeight - pin_i
```

A larger `pin_i` means an earlier release. With pins of 96/111/126/141 the
lowest-pinned card (card 4) starts getting pushed up a full 45px of scroll
before card 1 does, so the stack compresses from the bottom as it exits.

Fix: give every card the **same** `top`, so every card releases at the same
scroll position, and produce the 17px visual offset with
`transform: translateY(calc(var(--i) * 17px))`. Transforms are applied after
layout and do not participate in sticky's math, so the stack now moves as one
unit and the gaps stay constant right through the exit.

Verified: gaps stay constant and equal at every scroll position, including during
release.

### Side effect to know about

`transform` makes the element a containing block for `background-attachment: fixed`.
The card texture therefore anchors to the card instead of the viewport, so it
scrolls with the card. This is acceptable and arguably more natural. It does not
break tab/card texture continuity, because the tab is a descendant and resolves
against the same transformed ancestor.

> **Keep `background-attachment: fixed` on `.folder` and `.folder-tab`.** It is
> free here for exactly the reason above: resolving against the transformed card
> rather than the viewport, it never triggers a viewport repaint on scroll. It is
> also the only thing making each tab's texture continuous with its card, since
> `.folder-tab` inherits `background-image` from the card and both resolve
> against the same ancestor. Drop it and the texture restarts inside every tab,
> putting a visible seam at the tab/card join.
>
> The same property on `.paper-page` was the opposite case and has been removed.
> That element scrolls, so its fixed background could not be composited and the
> browser repainted the full-page texture every frame, which is what made the
> background jitter. The page texture now lives on the already-`position: fixed`
> `.paper-page::before` layer, promoted with `transform: translateZ(0)`.

---

## 4. The last card needs a flow spacer, not `padding-bottom`

A sticky element can only stay pinned while there is room left in its containing
block. Card 4 is the last child, so without extra room its bottom edge coincides
with the container's bottom and it has **zero** sticky range: it scrolls straight
past the top instead of pinning.

**Correction (previous round).** An earlier version of this doc said the fix was
`padding-bottom` on `.folder-stack`. It is not: a sticky box is constrained to
its containing block's **content** box, so parent padding buys no sticky range at
all. With `padding-bottom` card N still had exactly zero range and slid past the
top (measured). Margin is outside the containing block and contributes nothing
either.

Fix that actually works: a flow spacer, `.folder-stack::after { display: block;
height: 120px }`. A spacer grows the container's content box without growing card
N's own margin box, so card N gets the full 120px.

Currently `120px`. Raising it makes the whole stack hold pinned for longer;
lowering it releases sooner. It also shows as blank space after the stack exits,
so it is a direct trade-off. 320px was tried and rejected as too much blank.

Measured at a 1400x900 viewport: card 4 pins at `top: 147px` from scrollY 2496
to 2610, roughly 115px of dwell, then all four release together with the gaps
locked at 17.0px.

---

## 5. Card 1's top-left corner is square on purpose

Card 1's tab sits flush at the card's left edge. If the card also has a 14px
top-left radius, its border curves inward exactly where the tab's straight left
border comes down, and the two cannot meet: you get a visible disconnect.

Fix: square that one corner (`border-radius: 0 14px 14px 14px`) and let the tab's
own rounded top-left corner act as the folder's outer corner. Cards 2 to 4 keep
the normal radius because their tabs sit mid-edge, nowhere near the corner.

(The wash pseudo-element used to need the same asymmetric radius or it showed a
crescent at the corner. There is no wash any more, so only the card itself takes
the asymmetric radius.)

**Card 1's tab keeps the shared `border-radius: 14px 14px 0 0`.** It used to be
overridden to `0 14px 0 0`, squaring its top-left. That only made sense while
that tab also had `border-left: none` (§7): a curve with no left border to
follow reads as a chipped corner. Once the border came back, the square corner
was just the odd one out among four tabs -- and it is precisely the corner this
section depends on, since the card's own top-left is square and the tab's
rounded top-left *is* the folder's outer corner. The override is gone.

Verified at dpr 2: a clean quarter-circle arc from css (52, 629) to (40, 640),
with the straight left border running unbroken from y 640 down to the card.

---

## 6. `left: -1px` is a padding-box correction, not a fudge

An absolutely positioned child is placed against its containing block's
**padding box**, not its border box. The card has a 1px border, so `left: 0`
puts the tab's left border 1px *inside* the card's left border, which renders as
a small step where the tab meets the card.

`left: -1px` backs it out so both borders land on the same x. Measured result:
`tabLeft - cardLeft === 0`, i.e. exactly colinear.

The same applies vertically: `top: -45px` with `height: 45px` places the tab's
bottom edge 1px into the card, covering the card's top border across the tab's
width so there is no seam there.

---

## 7. Semi-transparent borders must never overlap

The prototype's hairline was `rgba(120,120,120,.4)`, i.e. **semi-transparent**.
Where two elements with that border overlapped by even one pixel the alpha
composited (0.4 over 0.4 is about 0.64) and that pixel rendered visibly darker.
At the tab/card junction it read as a jagged notch.

This cost a long debugging detour. Nudging positions by 1px never fixes it
because the cause is vertical *overlap*, not horizontal alignment.

> **The border is opaque now.** It is `var(--foreground)`, `#09090b`. Opaque
> hairlines of the same colour on the same pixel composite to that same colour,
> so the alpha-stacking failure mode is gone entirely.

### Card 1's tab keeps its `border-left`

An earlier version of this doc said card 1's tab must drop `border-left`,
because two hairlines along that edge produced a permanent double line. **That
was specific to the semi-transparent hairline and no longer applies.** Dropping
it left the tab with no left border at all over its full 45px height, while the
card's own left border only began 45px lower down, so the stack's top-left
corner visibly disconnected.

Restored, and verified at the pixel level rather than by eye. Rendered at
`devicePixelRatio: 2`, scanning the column at css x = 40 through the tab, the
junction, and into the card:

| row | role | luma at img x 78..85 |
| --- | --- | --- |
| css 110 | tab | 250 250 **10 10** 242 242 242 |
| css 141 | junction | 250 250 **10 10** 241 242 243 |
| css 200 | card | 250 250 **10 10** 242 242 242 |

One continuous run, css y 96.0 to 330.5, exactly 2 device px (1 css px) wide at
every row, at the same x, at a uniform luma 10. No gap, no step, no doubled
pixel.

The vertical join is equally clean: sampled inside the tab's width, the column
across `card.top` stays flat at 240-245 (the tab covers the card's top border),
while outside the tab's width the card's top border shows as the intended
single 1px line.

Two consequences that still hold:

1. Keep the tab/card overlap deliberate and minimal (`tab.bottom - card.top`
   must be exactly 1), and do not stack two hairlines along the same run for
   any reason other than this one, which is verified.
2. If the border ever goes back to a semi-transparent colour, re-read this
   section: the double line comes straight back.

### The tab's wash pseudo-element is gone

`.folder-tab::before` used to carry `z-index: -1`, because an absolutely
positioned pseudo-element with `z-index: 0` paints **above** inline text and
would have covered the tab label. That pseudo-element has been deleted along
with the card wash, so the note no longer applies. The tab's texture is a
`background-image` rather than a positioned child, and backgrounds always paint
below inline content, so the label needs no help.

## 8. Tab geometry

With N cards:

```
--tab-step: calc(80% / N)          /* 80%, not 100%: see below */
width      = calc(var(--tab-step) - 10px)
left       = calc(-1px + var(--i) * var(--tab-step))
```

**Correction (previous round).** This section used to give the step as
`100% / N`. That is wrong: at `100% / N` the row spans the card's full width and
covers the stacked rims, which is the layout that was tried and rejected. The
divisor is `80%`, which is what keeps the row inside the left 80% at any N.

At N = 4 that is the shipped `20%` / `calc(20% - 10px)`. Measured at a 1400px
viewport: tabs at 40 to 293.6, 303.6 to 557.2, 567.2 to 820.8, 830.8 to 1084.4,
against a card spanning 40 to 1360. Gaps measured 10 / 10 / 10.02px.

The tabs deliberately cover only the left 80%. The clear right 20% is where the
stacked card rims show, which is what sells the "stack of folders" read. Do not
stretch the tabs to full width; that was tried and rejected.

---

## 9. Debugging method

Do not eyeball this at high zoom. Screenshots of 1px hairlines are misleading.
Measure instead:

```bash
# render headless and read real geometry out of the DOM
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-sandbox --virtual-time-budget=5000 \
  --window-size=1400,900 --dump-dom "file:///path/to/page.html"
```

Inject a small script that prints `getBoundingClientRect()` deltas, for example
`tab.left - card.left` (must be 0) and `tab.bottom - card.top` (the intended
overlap). Chrome can also `--screenshot`, and Pillow is available locally for
reading exact pixel values along a column when a border is in question.

Three things that will waste your time if you do not know them:

- **`--dump-dom` / `--screenshot` against `npm run dev` renders blank.** Virtual
  time never settles with HMR connected, so Chrome captures before paint. Build
  and `next start` on a spare port first, or point it at a static fixture.
- **The page scrolls smoothly** (`scroll-behavior: smooth` in `globals.css`).
  `scrollTop = y` then reading a rect on the next line gives the *old* geometry.
  Use `scrollTo({ top: y, behavior: 'instant' })` and wait a frame.
- **A hidden in-app browser pane stops rendering.** Computed styles still read
  correctly, but every rect comes back zero. Zeroes everywhere means the pane is
  hidden, not that the layout broke.

For a scroll sweep, driving Chrome over CDP (`--remote-debugging-port`, then
`Runtime.evaluate` with `awaitPromise`) is more reliable than any of the
one-shot flags. That is how the §4 and §8 numbers above were re-measured.

---

## 10. Values that are load-bearing

Changing any of these without re-reading the section above will reintroduce a bug.

| Value | Why |
| --- | --- |
| `.folder { top: 96px }` identical on all cards | §3, keeps gaps from collapsing |
| `transform: translateY(--i * 17px)` | §3, the stagger, must not become `top` |
| `.folder-stack::after { height: 120px }` | §4, card 4's only sticky room; must be a spacer, not padding |
| first card `border-radius: 0 14px 14px 14px` | §5 |
| `.folder-tab { left: calc(-1px + ...) }` | §6, padding-box correction |
| `.folder-tab { --tab-step: calc(80% / var(--n)) }` | §8, keeps the row in the left 80%; not `100% / N` |
| `background-attachment: fixed` on `.folder` and `.folder-tab` | §3, free here, and the only thing keeping tab texture continuous with its card |
| no `background-attachment: fixed` on `.paper-page` | §3, it scrolls, so a fixed background repaints every frame |
| `.folder-stack { margin-bottom: calc(80px + (--n - 1) * 17px) }` | §12, clears the stagger overhang; must be margin, not the spacer |
| navbar `z-index: 20` | must exceed card `z-index: 1..4` |

---

## 11. The site is light only

There is no theme toggle and no dark mode. `next-themes` has been removed, the
`.dark` token block and the `dark` Tailwind variant are gone from
`app/globals.css`, and `:root` declares `color-scheme: light` so native UI
(scrollbars, form controls) stays light even when the OS is set to dark.

Verified with `prefers-color-scheme: dark` emulated: no `.dark` class on `<html>`,
`body` background `rgb(250, 250, 250)`, computed `color-scheme: light`, and a
stale `localStorage.theme = "dark"` left over from the old toggle has no effect,
because nothing reads it any more.

### The textures are light images, and that is now the only case

`grid-paper.webp` averages RGB (237.7); `rice-paper.webp` averages
(244.8, 242.8, 239.6). Both are already light and near neutral, so:

- the page stacks a flat 50% white wash under the grid texture, on the fixed
  `::before` layer (§3);
- the cards carry the rice-paper texture with **no wash at all** — red minus
  blue is 5, which is invisible.

Measured from a 2x render: page rgb(243.6, 243.6, 243.6), r-b +0.0; card r-b
+4.9, which is the paper itself. Nothing reads warm.

An earlier dark mode painted a `#1b1712` overlay over both, which is a warm
brown, and two passes were rejected for looking brownish. **If dark mode is ever
reinstated, do not overlay these textures** — multiply them down against a flat
neutral instead, and note that the multiplier sets the card's final luma, so it
must be well above `--background` (a `#09090b` multiply lands the card at luma
8.6, darker than the page, with the grain crushed out).

The audit to re-run after any colour change:

```js
[...document.querySelectorAll('.paper-page *')]
  .filter(el => { const m = getComputedStyle(el).color.match(/[\d.]+/g);
                  return m && m[0] - m[2] > 6 && el.textContent.trim(); })
  .map(el => el.className);   // must be []
```

---

## 12. The stagger overhangs the container, and the next section must clear it

`transform: translateY(calc(var(--i) * 17px))` is applied after layout, so it
moves the card without moving the box the browser reserved for it. Sticky makes
this worse in a way that is easy to miss:

- Card N sticks until its box reaches the container's bottom, which the 120px
  flow spacer allows (§4). Once released it **stays** at that clamped position
  rather than snapping back to its flow position.
- So card N's final resting box bottom is the container's content bottom, and
  the transform then pushes it a further `(N - 1) * 17px` below that.

Net effect: the last card visually hangs `(N - 1) * 17px` -- 51px at N = 4 --
below `.folder-stack`'s own box. The next sibling therefore starts *underneath*
it. The `<hr class="rule">` between the stack and the timeline was being painted
51px inside card 4's face: correctly on top of the card (z-order is fine), but
reading as a stray line across the card rather than a section divider, so it
looked like the divider was missing.

Fix: `margin-bottom: calc(80px + (var(--n) - 1) * 17px)` on `.folder-stack`,
with `--n` passed to the container as well as to each card.

**Margin, deliberately.** Per §4 margin sits outside the containing block, so it
buys no sticky room and does not move the release point. Adding the clearance to
the `::after` spacer instead would have extended card N's dwell and changed the
whole stack's exit timing. Verified after the change: card 4 still pins at
`top: 147px` for scrollY 2500-2600 and the gaps stay `(17, 17, 17)` through
release, while the divider now sits 81px below card 4's bottom border -- mirroring
the 80px above the stack.

Under 880px the cards are static (`transform: none`), so there is no overhang and
the media query resets `margin-bottom` to 40px.

### Measuring this

`getBoundingClientRect()` on the last card **at scrollY 0** gives its flow
position, which is 120px higher than where it actually comes to rest. Measure it
at a scroll position past release, or read the rendered pixels. Trusting the
scroll-0 rect will tell you the divider has 69px of clearance when it is really
51px underneath the card.
