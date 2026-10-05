/**
 * One-shot migration: creates the projects and otp_codes tables.
 * Requires POSTGRES_URL in .env.local (run `vercel env pull .env.local` first).
 *
 * Run with: npm run migrate
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  if (!process.env.POSTGRES_URL) {
    console.error(
      "POSTGRES_URL is not set. Run `vercel env pull .env.local` first."
    );
    process.exit(1);
  }

  const { sql } = await import("@vercel/postgres");

  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`;

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      slug text NOT NULL UNIQUE,
      description text NOT NULL DEFAULT '',
      type text NOT NULL,
      cover_image_url text NOT NULL DEFAULT '',
      github_url text NOT NULL DEFAULT '',
      live_url text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS tech_stack text[] NOT NULL DEFAULT '{}'
  `;

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS gallery_images text[] NOT NULL DEFAULT '{}'
  `;

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS cover_image_alt text NOT NULL DEFAULT ''
  `;

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS gallery_image_alts text[] NOT NULL DEFAULT '{}'
  `;

  // [{ title, problem, approach, result }] — ordered case-study timeline
  // shown on the project detail page.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS milestones jsonb NOT NULL DEFAULT '[]'::jsonb
  `;

  // Multi-select project types (replaces the single `type` column below).
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS types text[] NOT NULL DEFAULT '{}'
  `;

  // One-time backfill: carry the old single `type` value into `types` for
  // any row that predates the column. No-op once every row has been migrated.
  await sql`
    UPDATE projects
    SET types = ARRAY[type]
    WHERE cardinality(types) = 0 AND type IS NOT NULL AND type <> ''
  `;

  // Short homepage pitch, separate from the longer `description` shown on the
  // project page and the /projects cards.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS tldr text NOT NULL DEFAULT ''
  `;

  // Long-form case-study body shown on the project detail page. `description`
  // stays the one-sentence line used on the /projects cards.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS overview text NOT NULL DEFAULT ''
  `;

  // One-time backfill: older rows kept the long body in `description`, so move
  // it into `overview`. No-op once every row has an overview.
  await sql`
    UPDATE projects
    SET overview = description
    WHERE overview = '' AND description <> ''
  `;

  // Manual homepage curation: lower rank shows first, NULL = not featured.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS featured_rank int
  `;

  // Year the work happened. Nullable: older rows have no year until one is set.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS year int
  `;

  // --- case-study fields, all optional ---
  // Every one defaults empty, so the eight rows that predate them keep
  // rendering: the detail page hides each section when its field is blank.

  // How the work was staffed and how long it ran, e.g. "Solo build, 3 weeks".
  // Free text rather than separate role/duration columns: the phrasing differs
  // too much between a solo project and a team one to split.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT ''
  `;

  // [{ figure, caption }] — the headline results strip. Capped at three by the
  // validator, because the strip is a row of three and a fourth would wrap.
  // `figure` is text, not a number: "83%", "+8 pts" and "3 weeks" all belong.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS outcomes jsonb NOT NULL DEFAULT '[]'::jsonb
  `;

  // What the project does NOT do. One entry per honest caveat.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS limitations text[] NOT NULL DEFAULT '{}'
  `;

  // Pipeline/architecture diagram, uploaded to Blob like the other images.
  // Separate from gallery_images because it is placed, not carouselled.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS architecture_image_url text NOT NULL DEFAULT ''
  `;

  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS architecture_image_alt text NOT NULL DEFAULT ''
  `;

  // Archive instead of delete: hidden records stay available in the admin and
  // keep all of their source data and assets.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT true
  `;

  // Ordered case-study sections. The default reproduces the current Rice Leaf
  // detail page exactly, while each project can reorder, remove, or extend it
  // with repeatable text and image blocks in the admin. Blank text blocks are
  // hidden publicly, so Reflection can be present as an editing prompt without
  // leaving an empty heading on a new project.
  await sql`
    ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS content_blocks jsonb NOT NULL DEFAULT
    '[
      {"id":"timeline","type":"timeline","title":"How I solved it.","eyebrow":""},
      {"id":"gallery","type":"gallery","title":"From the build.","eyebrow":""},
      {"id":"architecture","type":"architecture","title":"Architecture.","eyebrow":"Pipeline, one pass"},
      {"id":"limitations","type":"limitations","title":"Limitations.","eyebrow":"What it does not do"},
      {"id":"reflection","type":"text","title":"Reflection.","eyebrow":"What I learned","body":""},
      {"id":"stack","type":"stack","title":"Stack.","eyebrow":"Named exactly as it ships"}
    ]'::jsonb
  `;

  await sql`
    ALTER TABLE projects
    ALTER COLUMN content_blocks SET DEFAULT
    '[
      {"id":"timeline","type":"timeline","title":"How I solved it.","eyebrow":""},
      {"id":"gallery","type":"gallery","title":"From the build.","eyebrow":""},
      {"id":"architecture","type":"architecture","title":"Architecture.","eyebrow":"Pipeline, one pass"},
      {"id":"limitations","type":"limitations","title":"Limitations.","eyebrow":"What it does not do"},
      {"id":"reflection","type":"text","title":"Reflection.","eyebrow":"What I learned","body":""},
      {"id":"stack","type":"stack","title":"Stack.","eyebrow":"Named exactly as it ships"}
    ]'::jsonb
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS cvs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      filename text NOT NULL,
      url text NOT NULL,
      is_active boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS otp_codes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL,
      code text NOT NULL,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS otp_codes_email_idx ON otp_codes (email)
  `;

  console.log("Migration complete: projects + otp_codes tables ready.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
