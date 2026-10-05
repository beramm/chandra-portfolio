# Prompt for a fresh session: paper redesign of /projects and /about

Copy everything below the line into a new Claude Code session started in this repo.

---

Bring `/projects`, `/projects/[slug]` and `/about` onto the paper design language
the homepage already uses.

Read these first, in this order:

- `docs/paper-design-system.md`: the extracted source of truth. Page shell,
  palette, ink tokens, type roles, spacing rhythm, surfaces, the two button
  shapes, colour discipline, motion, accessibility floor, copy rules. Every
  value in it was read from shipped code or measured from a 2x render. The two
  page specs depend on it and do not repeat it.
- `docs/projects-page-spec.md`: `/projects` index and `/projects/[slug]`.
- `docs/about-page-spec.md`: `/about`.
- `docs/folder-stack-mechanics.md`: read §9 (measurement method and the
  environment traps) and §10 (load-bearing values you must not touch). You do
  not need the rest unless you end up editing the homepage stack.

Scope: those three routes, plus the shared extraction and the nav/footer change
below. **Do not touch** the data model, `lib/db.ts`, the filter URL contract,
auth, `proxy.ts`, or admin. Admin deliberately keeps the plain Tailwind look.
`content/about.ts` stays as written, with the single exception in the About spec
§6 (replacing an em dash if one appears in a highlight string).

## Two decisions are already made. Do not re-ask them.

1. **Nav and footer get unified.** Promote `components/home/HomeNav.tsx` and
   `components/home/Contacts.tsx` to site-wide, and delete `components/Nav.tsx`
   and `components/Footer.tsx`. `HomeNav` needs two additions: an active-route
   state for the current page, and a `Home` link. `Contacts` is already
   route-agnostic. Both currently render only under `/` because `Nav`/`Footer`
   return `null` there; that inversion goes away. Keep admin excluded, the way
   `Nav` excludes it today. This is design system §13, and it is approved.
2. **All three routes in one session**, in the order below.

## Order of work

This order is not arbitrary. Step 1 creates the file everything else imports,
and step 3 gives the shared spine a known-good reference before two more
consumers depend on it.

1. **Extract `app/paper.css`** and import it from `app/layout.tsx`: the
   `.paper-page` shell and its fixed texture layer, the ink tokens, heading and
   link resets, `.rule`, `.cta`, `.btn`. Leave the folder stack rules in
   `app/home.css`. Verify the homepage is byte-identical in behaviour after the
   move before going further, using the acceptance checks in
   `docs/homepage-redesign-spec.md` §9.
2. **Nav and footer unification**, per the decision above.
3. **Extract the shared `.flow` spine** (dashed spine, numbered dots, row grid)
   into `app/paper.css`. Move the homepage `.exp-flow` onto it **first**, so any
   regression shows up against measurements that already exist, then bring
   `/about` Experience and `ProjectTimeline` over.
4. **`/about`**, the simplest page, and the best validation of steps 1 and 3.
5. **`/projects` index**: shell and header, then filters, then the card, then
   the grid and empty state.
6. **`/projects/[slug]`**: shell and column, header, carousel frame, prose,
   actions, milestones.
7. `npm run lint`, `npm run build`, then the acceptance checks in both page
   specs, plus a re-run of `docs/homepage-redesign-spec.md` §9 to prove the
   homepage did not regress.

## Constraints that override any instinct to tidy

1. **`background-attachment: fixed` does not transfer to the new cards.** It is
   free on `.folder` only because that element has a `transform`, which makes it
   a containing block, so the texture resolves against the card. A plain grid
   card has no transform, so a fixed attachment anchors to the viewport and the
   texture slides under the card as you scroll. Use the default `scroll` on
   every new card. Design system §6.
2. **Do not reuse `.folder` for the projects grid.** It is 640px tall, sticky,
   staggered and textured. A grid of them is unreadable. Build the quieter
   `.proj-card` the projects spec §2 describes. None of the stack machinery in
   `docs/folder-stack-mechanics.md` §10 should appear on `/projects`.
3. **`--border` is banned on paper.** It measures 1.15:1 against the composited
   page and vanishes into the grain. Structural outlines get `--foreground`
   (18.03:1), separators get `--rule-ink` (1.92:1). Every `border-border` on
   these routes is a bug, not a style choice.
4. **Keep the `:where()` link reset.** `:where(.paper-page) :where(a)` has zero
   specificity on purpose. Rewriting it as `.paper-page a` makes it (0,1,1),
   which silently beats every single-class component rule and is what once
   rendered the CV button as black text on a black pill.
5. **Blue is only for interactive things**, plus `::marker`. Selected filter
   chips invert to `--foreground`, they do not go blue. Dates, tags, meta,
   counts and the Highlights bullets are all `--muted-foreground` or
   `--foreground`. Design system §8 has the two audit snippets; both must come
   back clean.
6. **No em dashes in anything the visitor reads**, including empty states and
   button labels. Commas or full stops.
7. The site is **light only**. No `dark:` variants, no `.dark` rules, no theme
   toggle. `:root` sets `color-scheme: light`.

## Three items need judgment rather than a mechanical edit

- **Education on `/about`** (About spec §5) is currently the only card on the
  page and reads as an orphan. The spec prefers folding it into the Experience
  spine as one more row. Pick that or make it a proper paper surface, but do not
  leave it as the current `bg-card` in-between. Say which you chose and why.
- **Highlights bullets** (About spec §6): mono index `01 02 03` is preferred over
  a neutral mark. Your call.
- **Tuning values throughout both specs are starting points, not measurements.**
  Card `minmax(300px, 1fr)`, the 760px detail column, pill padding, the 96px
  header padding. Adjust them if they look wrong once rendered, and report what
  you changed and why.

## Verification, and the environment traps

Measure the DOM. Do not eyeball screenshots. `docs/folder-stack-mechanics.md` §9
has the method. Four traps that will cost you a lot of time if you rediscover
them yourself:

- **Headless Chrome renders blank against `npm run dev`.** Virtual time never
  settles while HMR is connected, so the screenshot fires before paint. Run
  `npm run build` then `npx next start -p 3101` and point the browser at that.
- **The page scrolls smoothly** (`scroll-behavior: smooth` in `globals.css`).
  Setting `scrollTop` and reading a rect on the next line gives stale geometry
  and makes sticky look broken. Use `scrollTo({ top: y, behavior: 'instant' })`
  and wait a frame.
- **A hidden in-app browser pane stops rendering.** Computed styles still read
  correctly but every rect comes back zero and React appears not to hydrate.
  Zeroes everywhere means the pane is hidden, not that the layout broke.
- **`el.focus()` does not trigger `:focus-visible`.** Measuring focus rings that
  way reports the browser default. Dispatch real Tab key events instead.

Driving Chrome over CDP (`--remote-debugging-port`, then `Runtime.evaluate` with
`awaitPromise`) is more reliable than any one-shot Chrome flag, and is how the
numbers in these docs were produced.

Also: `getBoundingClientRect()` on a sticky element at scrollY 0 reports its flow
position, which can be far from where it comes to rest. Measure past the release
point.

## When done

Run `npm run lint` and `npm run build`. Re-verify the acceptance checks in
`docs/projects-page-spec.md` §5, `docs/about-page-spec.md` §10, and
`docs/homepage-redesign-spec.md` §9. **Report each check with the measured value,
not just a pass mark.**

Update `docs/paper-design-system.md` in the same pass if implementation proves any
of it wrong, and resolve §13 (the open architecture decision) to record what was
actually built.

Do not commit or push. Show me the diff summary and anything the specs got wrong.
