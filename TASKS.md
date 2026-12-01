# TASKS.md

## Phase 0 — Setup

- [x] `npx create-next-app@latest` (TypeScript, Tailwind, App Router, `src/` optional)
- [x] Set up ESLint/Prettier
- [ ] Push to GitHub, connect Vercel for preview deploys
- [x] Add base fonts (next/font)

## Phase 1 — Vercel Postgres + Blob setup

- [x] Neon Postgres integration installed via `vercel integration add neon`, attached to project (Vercel Postgres is now Neon on the marketplace)
- [x] Blob store created + linked via `vercel blob create-store chandra-portfolio-blob --access public`
- [x] `vercel env pull .env.local` — `POSTGRES_URL` (+ variants) and `BLOB_READ_WRITE_TOKEN` present locally
- [x] Migration script written (`scripts/migrate.ts`, run via `npm run migrate`) — creates `projects` table (id, name, slug, description, type, cover_image_url, github_url, live_url, created_at, updated_at)
- [x] Migration script covers `otp_codes` table (id, email, code, expires_at, created_at)
- [x] Run `npm run migrate` against the attached Postgres store — `projects` + `otp_codes` tables created
- [x] `npm install @vercel/postgres @vercel/blob`
- [x] `lib/db.ts` — query helpers using `@vercel/postgres`

## Phase 1b — Auth (OTP)

- [x] MailerSend account + API key → `MAILERSEND_API_TOKEN` + `MAILERSEND_FROM_EMAIL` set in all Vercel envs + `.env.local` (trial domain `test-3m5jgrop9nxgdpyo.mlsender.net`; trial sends only to account owner's email)
- [x] `ADMIN_EMAIL` env var (only this address can log in) — set in all Vercel envs + `.env.local`
- [x] `POST /api/auth/request-otp` — generate code, store, email it, rate-limit (5/hour)
- [x] `POST /api/auth/verify-otp` — check code+expiry, delete row, sign JWT, set httpOnly cookie
- [x] `POST /api/auth/logout` — clear cookie
- [x] `proxy.ts` (Next 16 replacement for `middleware.ts`) — guard `/admin/*` and admin API routes
- [x] `JWT_SECRET` env var — generated, set in all Vercel envs + `.env.local`

## Phase 2 — Admin UI

- [x] `/admin/login` — email input + "send code" + code input (two-step client form)
- [x] `/admin/projects` — list of all projects (edit/delete, logout)
- [x] `/admin/projects/new` + `/admin/projects/[id]/edit` — shared `ProjectForm`: name, description, type (chips + custom input), photo upload, github url, live url (optional)
- [x] `POST /api/upload` — photo to Vercel Blob (`put()`, 5 MB cap, image MIME whitelist), return public URL
- [x] `GET/POST /api/projects`, `PUT/DELETE /api/projects/[id]` — mutations guarded by proxy, revalidate `/`, `/projects`, slug paths
- [x] Slug auto-generated from name (dedupe with `-2`, `-3` suffix — tested)
- [x] Validation client + server side (required fields, valid URLs) — server returns 400 on bad input

## Phase 3 — Layout & nav

- [x] Lock design direction: **motion-driven**, light + dark toggle, monochrome + blue accent (#2563EB light / #3B82F6 dark), Space Grotesk (headings) + Archivo (body). Tokens in `app/globals.css` `@theme` (Tailwind v4 is CSS-first — no `tailwind.config.ts` in this scaffold)
- [x] `app/layout.tsx` — base layout, metadata defaults (title template), next/font, `next-themes` ThemeProvider (class strategy, system default)
- [x] Nav component (sticky, active link state, theme toggle; hidden on `/admin/*`)
- [x] Footer component (socials, links; hidden on `/admin/*`)

## Phase 4 — Home page

- [x] `ui-ux-pro-max` skill: queried landing patterns — Portfolio Grid (hero → grid → about → contact, neutral bg, visuals first)
- [x] Hero section (name, tagline, CTAs) — staggered entrance animation, reduced-motion safe
- [x] Featured projects grid (3 newest from DB, `ProjectCard` + scroll `Reveal`, ISR `revalidate = 3600` + on-demand revalidation from admin writes)
- [x] Skills/stack strip
- [x] Contact section on `/` (`#contact`, mailto CTA — Phase 7 may upgrade to form)

## Phase 5 — Public projects

- [x] `ui-ux-pro-max` skill queried (results not relevant — standard case-study layout used)
- [x] `/projects` — list page, `ProjectCard`, filter chips by `type` (distinct values from DB, `?type=` searchParam, server-filtered)
- [x] `/projects/[slug]` — detail page (cover, type badge, date, description, GitHub/live links; 404 if missing)
- [x] `generateMetadata` per project (title, description, OG image from cover)
- [x] On-demand revalidation: admin create/update/delete calls `revalidatePath` for `/`, `/projects`, and slug paths (wired in Phase 2)

## Phase 6 — About

- [x] Bio content — derived from CV (AI Engineer, Denpasar; Sanata Dharma Informatics 3.87; Apple Developer Academy Bali 2026)
- [x] Timeline/experience component (Apple Academy, PT. Sinergi Merah Putih, Bangkit Academy) + education card + highlights (IT Days 1st place, IEEEXtreme top-10 ID, TF Developer cert)
- [x] Home hero tagline, Stack strip, site metadata, footer name updated with real CV data (LinkedIn URL in footer still placeholder — need the real profile URL)

## Phase 7 — Contact

- [x] Decide mailto vs form — **mailto** (contact section on `/` with `#contact` anchor, built in Phase 4)
- [x] ~~If form: API route + email service integration~~ (not needed)
- [x] ~~Basic validation + success/error state~~ (not needed)

## Phase 8 — Polish

- [x] `ui-ux-pro-max` skill: `--domain ux` checklist pass — reduced-motion ✓, ease-out ✓, restrained animation ✓; added global `:focus-visible` ring + skip-to-content link
- [x] Mobile responsive (max-w containers, sm/lg grid breakpoints, flexible nav/footer)
- [x] Dark mode toggle (built in Phase 3; `theme-color` viewport meta added per theme)
- [x] Favicon (`app/icon.tsx` generated "B" mark), OG image (`app/opengraph-image.tsx` branded card), `metadataBase` + per-route metadata
- [x] Lighthouse (local prod build): performance 94, accessibility 100, best-practices 100, SEO 100 (LCP 3.1 s locally — hero fade-in delays it; expect better on Vercel CDN)

## Phase 9 — Deploy

- [x] Production live at **https://bramchandra.vercel.app** (note: `chandra-portfolio.vercel.app` was taken by another user's site — claimed `bramchandra.vercel.app` instead; `NEXT_PUBLIC_SITE_URL` + `metadataBase` point there)
- [x] GitHub repo `beramm/chandra-portfolio` pushed; connect to Vercel project (Settings → Git) for auto-deploys — **verify connected**
- [ ] Custom domain (optional — `.vercel.app` subdomain works now)
- [ ] Analytics (decide: none / Vercel Analytics)
- [x] Seeded 5 CV projects via prod API (cover photos pending — add via `/admin`)
- [ ] Final content review (project GitHub links are profile placeholder `github.com/beramm` — swap for real repo URLs in admin; add cover photos)
- [x] Postgres (Neon) + Blob attached, env vars propagated
- [x] All env vars in prod (MAILERSEND_API_TOKEN, MAILERSEND_FROM_EMAIL, ADMIN_EMAIL, JWT_SECRET, NEXT_PUBLIC_SITE_URL)

## Phase 10 — Revision 1 (tech stack, filters, UX polish)

- [x] `tech_stack text[] NOT NULL DEFAULT '{}'` — idempotent ALTER in `scripts/migrate.ts`, ran `npm run migrate` (re-ran to confirm idempotency)
- [x] `lib/db.ts` — `Project.tech_stack`, create/update SQL (pg array cast), `getTechStacks()` (unnest distinct), `getProjectsFiltered(type?, tech?)` replaces `getProjectsByType`
- [x] `lib/validate.ts` — parse/trim/dedupe `tech_stack` (optional, default `[]`, cap 20)
- [x] Admin: `TechStackInput` tag-chips (free-form Enter/comma + suggestions from DB) wired into `ProjectForm` + new/edit pages
- [x] Tech chips on `ProjectCard` (max 4 + `+N` overflow, spans — card is a Link) and detail page (linked to `/projects?tech=`)
- [x] `/projects` — `?tech=` filter, type+tech compose (AND), labeled chip rows preserve other param, filter-aware empty state
- [x] Home stack chips link to `/projects?tech=<name>` (empty state covers non-matching labels)
- [x] `formatType()` in `lib/format.ts` (AI/ML/etc acronyms + title case) applied to card, detail, admin list, filter chips
- [x] Smooth scroll: `html { scroll-behavior: smooth }` + `data-scroll-behavior="smooth"` on `<html>` + `scroll-mt-16` on `#contact`
- [x] Skeletons: shared `components/Skeleton.tsx` + `loading.tsx` for `/`, `/projects`, `/projects/[slug]`, `/admin/projects`
- [x] `npm run lint` + `npm run build` pass; DB smoke test: array insert/update/filter verified against live DB (temp row cleaned up)
- [ ] Manual browser checks: admin tech tags flow, filters combined, smooth scroll from `/projects` → `/#contact`, skeletons on throttled load
- [ ] Fill in `tech_stack` for the 5 seeded projects via `/admin` (all currently `{}`)

## Phase 11 — Project detail page as a case study

Spec: `docs/project-detail-spec.md` · Prompt: `docs/IMPLEMENT-PROMPT-PROJECT-DETAIL.md`
Prototype: https://claude.ai/code/artifact/d1725d98-798a-40a8-bb83-73b0b38647e8

Research: nine portfolios read directly. Studio case studies carry the real
template; none of the five showed a metric and none had an architecture diagram,
so those two are the differentiators rather than catch-up work.

- [x] `role text`, `outcomes jsonb`, `limitations text[]`, `architecture_image_url text` — idempotent ALTERs in `scripts/migrate.ts`, all defaulting empty
- [x] `lib/db.ts` — `Outcome` type, four fields on `Project`, create/update signatures + INSERT/UPDATE column lists
- [x] `lib/validate.ts` — `parseOutcomes` (drops figureless entries, caps at 3), limitations cap 8, role cap 80, diagram URL validated
- [x] Admin: new `OutcomesInput` (reorder/remove, hard cap 3), Role field, diagram upload via existing Blob route, Limitations textarea (one per line)
- [x] `tsc --noEmit`, `npm run lint`, `npm run build` pass
- [x] **`npm run migrate`** — run against the live Neon DB; all four columns present
- [x] Fill the new fields for Rice Leaf Disease Classification — `scripts/seed-rice-leaf.ts` writes role, outcomes and limitations from figures the row already stored. The diagram is an upload, so `architecture_image_url` is still empty and has to come from `/admin`
- [x] Un-comment `ProjectTimeline` in `app/projects/[slug]/page.tsx` — the heading moved out to the page's section rail, Problem and Approach now pair side by side
- [x] Masthead: meta triplet (`types` · `year` · `role`) replaces the `<dl>`; problem statement replaces the paragraph stack
- [x] Outcome strip, three across, hidden when `outcomes` is empty
- [x] Architecture section, full sheet width in an `overflow-x: auto` container, hidden when unset
- [x] Limitations list, hidden when empty
- [x] `getAdjacentProjects(slug)` in `lib/db.ts` + named next-project card + prev/next in `.pd-top`, wrapping at both ends
- [x] `app/projects/[slug]/loading.tsx` updated to mirror the new section order
- [x] Decided: `gallery_images` become a "From the build." strip below the timeline, as plates on a grid rather than slides
- [x] Built: 220px label rail per spec §3, pending a look at `.sec-head` as the alternative
- [x] Acceptance pass — `ai-transaction-tracker` (none of the new fields) renders one rule and no empty strips; sheet content box measures 1248px at 1440; only the diagram scrolls sideways; both §8 colour audits clean

Open on this phase:

- [ ] Upload a real architecture diagram for Rice Leaf via `/admin`
- [ ] Confirm the label rail, or swap the sections to `.sec-head`
- [ ] `components/ImageCarousel.tsx` is now unused; keep or delete
- [ ] Not ours: Next 16's `dangerouslyAllowLocalIP` SSRF guard rejects every remote image on a NAT64 network (the Blob host resolves to `64:ff9b::/96`, which `isPrivateIp` flags). Local-only, fine on Vercel

## Phase 12 — AI Travel Itinerary case study

- [x] Review the implementation and prior itinerary/portfolio conversations for public-safe facts
- [x] Write the project overview, four problem-solving milestones, outcomes, limitations, and reflection
- [x] Add a matching 4:3 project poster and public-safe architecture diagrams
- [x] Add an idempotent Blob + Postgres publishing script
- [x] Run the publishing script and verify the live project page
