import { sql } from "@vercel/postgres";
import type { ProjectBlock } from "@/lib/project-blocks";
import { withLocalProjectPoster } from "@/lib/project-posters";

/** One step in a project's problem-solving timeline. */
export type Milestone = {
  title: string;
  problem: string;
  approach: string;
  result: string;
};

/** One headline result in the outcomes strip on the project detail page. */
export type Outcome = {
  /** Text, not a number: "83%", "+8 pts" and "3 weeks" are all valid. */
  figure: string;
  caption: string;
};

export type Project = {
  id: string;
  name: string;
  slug: string;
  /** One sentence, shown on the /projects cards. */
  description: string;
  /** One paragraph; homepage highlight copy. Only featured projects need it. */
  tldr: string;
  /** Long-form body shown on the project detail page. */
  overview: string;
  types: string[];
  tech_stack: string[];
  cover_image_url: string;
  cover_image_alt: string;
  gallery_images: string[];
  gallery_image_alts: string[];
  milestones: Milestone[];
  /** How the work was staffed and how long it ran. Blank hides it. */
  role: string;
  /** Headline results strip; at most three. Empty hides the strip. */
  outcomes: Outcome[];
  /** Honest caveats, one per entry. Empty hides the section. */
  limitations: string[];
  /** Pipeline diagram. Blank hides the section. */
  architecture_image_url: string;
  architecture_image_alt: string;
  /** Ordered, composable middle of the project case study. */
  content_blocks: ProjectBlock[];
  github_url: string;
  live_url: string | null;
  /** Lower shows first on the homepage; null = not featured. */
  featured_rank: number | null;
  /** Year the work happened; null when unset. */
  year: number | null;
  /** False keeps the record editable in admin while removing it publicly. */
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

// pg serializes string[] -> '{a,b}' for text[] params; cast is TS-only
// (@vercel/postgres Primitive type excludes arrays).
const asPgArray = (v: string[]) => v as unknown as string;

// jsonb params go over the wire as a JSON string; the query casts to ::jsonb.
const asJsonb = (v: unknown) => JSON.stringify(v);

export type OtpCode = {
  id: string;
  email: string;
  code: string;
  expires_at: string;
  created_at: string;
};

// --- Projects ---

export async function getProjects(): Promise<Project[]> {
  const { rows } = await sql<Project>`
    SELECT * FROM projects WHERE is_public ORDER BY created_at DESC
  `;
  return rows.map(withLocalProjectPoster);
}

/** Admin inventory, including records archived from the public portfolio. */
export async function getAllProjects(): Promise<Project[]> {
  const { rows } = await sql<Project>`
    SELECT * FROM projects ORDER BY created_at DESC
  `;
  return rows.map(withLocalProjectPoster);
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const { rows } = await sql<Project>`
    SELECT * FROM projects
    WHERE is_public
    ORDER BY featured_rank IS NULL, featured_rank, created_at DESC
    LIMIT ${limit}
  `;
  return rows.map(withLocalProjectPoster);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { rows } = await sql<Project>`
    SELECT * FROM projects WHERE slug = ${slug} AND is_public LIMIT 1
  `;
  const project = rows[0];
  return project ? withLocalProjectPoster(project) : null;
}

/** Just enough of a project to name it in the pager and the next-project card. */
export type ProjectStub = { slug: string; name: string };

/**
 * The projects either side of `slug`, in the order `/projects` browses in.
 *
 * Ordered by `created_at DESC` to match `getProjects()`, so the sequence is the
 * one the visitor just scrolled through rather than a second, private one. Both
 * ends wrap: the last project's "next" is the first, so the pager never points
 * at a 404. Returns nulls when there is nothing to move to.
 */
export async function getAdjacentProjects(
  slug: string
): Promise<{ prev: ProjectStub | null; next: ProjectStub | null }> {
  const { rows } = await sql<ProjectStub>`
    SELECT slug, name FROM projects WHERE is_public ORDER BY created_at DESC
  `;

  const i = rows.findIndex((r) => r.slug === slug);
  if (i === -1 || rows.length < 2) return { prev: null, next: null };

  return {
    prev: rows[(i - 1 + rows.length) % rows.length],
    next: rows[(i + 1) % rows.length],
  };
}

export async function getProjectById(id: string): Promise<Project | null> {
  const { rows } = await sql<Project>`
    SELECT * FROM projects WHERE id = ${id} LIMIT 1
  `;
  const project = rows[0];
  return project ? withLocalProjectPoster(project) : null;
}

export async function getProjectTypes(): Promise<string[]> {
  const { rows } = await sql<{ type: string }>`
    SELECT DISTINCT unnest(types) AS type FROM projects ORDER BY 1
  `;
  return rows.map((r) => r.type);
}

/** Distinct tech across all projects, most-used first. */
export async function getTechStacksByUsage(): Promise<string[]> {
  const { rows } = await sql<{ tech: string }>`
    SELECT unnest(tech_stack) AS tech
    FROM projects
    GROUP BY 1
    ORDER BY count(*) DESC, tech
  `;
  return rows.map((r) => r.tech);
}

export async function getTechStacks(): Promise<string[]> {
  const { rows } = await sql<{ tech: string }>`
    SELECT DISTINCT unnest(tech_stack) AS tech FROM projects ORDER BY tech
  `;
  return rows.map((r) => r.tech);
}

export async function slugExists(slug: string): Promise<boolean> {
  const { rows } = await sql`
    SELECT 1 FROM projects WHERE slug = ${slug} LIMIT 1
  `;
  return rows.length > 0;
}

export async function createProject(data: {
  name: string;
  slug: string;
  description: string;
  tldr: string;
  overview: string;
  types: string[];
  tech_stack: string[];
  cover_image_url: string;
  cover_image_alt: string;
  gallery_images: string[];
  gallery_image_alts: string[];
  milestones: Milestone[];
  role: string;
  outcomes: Outcome[];
  limitations: string[];
  architecture_image_url: string;
  architecture_image_alt: string;
  content_blocks: ProjectBlock[];
  github_url: string;
  live_url: string | null;
  featured_rank: number | null;
  year: number | null;
  is_public: boolean;
}): Promise<Project> {
  const { rows } = await sql<Project>`
    INSERT INTO projects (name, slug, description, tldr, overview, types, tech_stack, cover_image_url, cover_image_alt, gallery_images, gallery_image_alts, milestones, role, outcomes, limitations, architecture_image_url, architecture_image_alt, content_blocks, github_url, live_url, featured_rank, year, is_public)
    VALUES (${data.name}, ${data.slug}, ${data.description}, ${data.tldr}, ${data.overview}, ${asPgArray(data.types)},
            ${asPgArray(data.tech_stack)}, ${data.cover_image_url}, ${data.cover_image_alt},
            ${asPgArray(data.gallery_images)}, ${asPgArray(data.gallery_image_alts)},
            ${asJsonb(data.milestones)}::jsonb,
            ${data.role}, ${asJsonb(data.outcomes)}::jsonb,
            ${asPgArray(data.limitations)}, ${data.architecture_image_url}, ${data.architecture_image_alt},
            ${asJsonb(data.content_blocks)}::jsonb,
            ${data.github_url}, ${data.live_url}, ${data.featured_rank}, ${data.year}, ${data.is_public})
    RETURNING *
  `;
  return rows[0];
}

export async function updateProject(
  id: string,
  data: {
    name: string;
    slug: string;
    description: string;
    tldr: string;
    overview: string;
    types: string[];
    tech_stack: string[];
    cover_image_url: string;
    cover_image_alt: string;
    gallery_images: string[];
    gallery_image_alts: string[];
    milestones: Milestone[];
    role: string;
    outcomes: Outcome[];
    limitations: string[];
    architecture_image_url: string;
    architecture_image_alt: string;
    content_blocks: ProjectBlock[];
    github_url: string;
    live_url: string | null;
    featured_rank: number | null;
    year: number | null;
    is_public: boolean;
  }
): Promise<Project | null> {
  const { rows } = await sql<Project>`
    UPDATE projects
    SET name = ${data.name},
        slug = ${data.slug},
        description = ${data.description},
        tldr = ${data.tldr},
        overview = ${data.overview},
        types = ${asPgArray(data.types)},
        tech_stack = ${asPgArray(data.tech_stack)},
        cover_image_url = ${data.cover_image_url},
        cover_image_alt = ${data.cover_image_alt},
        gallery_images = ${asPgArray(data.gallery_images)},
        gallery_image_alts = ${asPgArray(data.gallery_image_alts)},
        milestones = ${asJsonb(data.milestones)}::jsonb,
        role = ${data.role},
        outcomes = ${asJsonb(data.outcomes)}::jsonb,
        limitations = ${asPgArray(data.limitations)},
        architecture_image_url = ${data.architecture_image_url},
        architecture_image_alt = ${data.architecture_image_alt},
        content_blocks = ${asJsonb(data.content_blocks)}::jsonb,
        github_url = ${data.github_url},
        live_url = ${data.live_url},
        featured_rank = ${data.featured_rank},
        year = ${data.year},
        is_public = ${data.is_public},
        updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ?? null;
}

export async function deleteProject(id: string): Promise<boolean> {
  const { rowCount } = await sql`DELETE FROM projects WHERE id = ${id}`;
  return (rowCount ?? 0) > 0;
}

// --- CVs ---

export type Cv = {
  id: string;
  filename: string;
  url: string;
  is_active: boolean;
  created_at: string;
};

export async function getCvs(): Promise<Cv[]> {
  const { rows } = await sql<Cv>`
    SELECT * FROM cvs ORDER BY created_at DESC
  `;
  return rows;
}

export async function getActiveCv(): Promise<Cv | null> {
  const { rows } = await sql<Cv>`
    SELECT * FROM cvs WHERE is_active LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function createCv(
  filename: string,
  url: string,
  isActive: boolean
): Promise<Cv> {
  if (isActive) {
    await sql`UPDATE cvs SET is_active = false WHERE is_active`;
  }
  const { rows } = await sql<Cv>`
    INSERT INTO cvs (filename, url, is_active)
    VALUES (${filename}, ${url}, ${isActive})
    RETURNING *
  `;
  return rows[0];
}

export async function setActiveCv(id: string): Promise<boolean> {
  const { rowCount } = await sql`
    UPDATE cvs SET is_active = (id = ${id})
  `;
  return (rowCount ?? 0) > 0;
}

export async function getCvById(id: string): Promise<Cv | null> {
  const { rows } = await sql<Cv>`
    SELECT * FROM cvs WHERE id = ${id} LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function deleteCv(id: string): Promise<boolean> {
  const { rowCount } = await sql`DELETE FROM cvs WHERE id = ${id}`;
  return (rowCount ?? 0) > 0;
}

// --- OTP codes ---

export async function createOtpCode(
  email: string,
  code: string,
  expiresAt: Date
): Promise<void> {
  await sql`
    INSERT INTO otp_codes (email, code, expires_at)
    VALUES (${email}, ${code}, ${expiresAt.toISOString()})
  `;
}

export async function findValidOtpCode(
  email: string,
  code: string
): Promise<OtpCode | null> {
  const { rows } = await sql<OtpCode>`
    SELECT * FROM otp_codes
    WHERE email = ${email} AND code = ${code} AND expires_at > now()
    ORDER BY created_at DESC
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function deleteOtpCode(id: string): Promise<void> {
  await sql`DELETE FROM otp_codes WHERE id = ${id}`;
}

export async function countRecentOtpRequests(
  email: string,
  windowMinutes = 60
): Promise<number> {
  const { rows } = await sql<{ count: string }>`
    SELECT count(*)::text AS count FROM otp_codes
    WHERE email = ${email}
      AND created_at > now() - make_interval(mins => ${windowMinutes})
  `;
  return Number(rows[0]?.count ?? 0);
}
