import type { Milestone, Outcome } from "@/lib/db";
import {
  DEFAULT_PROJECT_BLOCKS,
  type ProjectBlock,
  type ProjectReferenceBlockType,
} from "@/lib/project-blocks";

export type ProjectInput = {
  name: string;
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
};

const MAX_MILESTONES = 12;
// Three, because the strip on the project page is a row of three: a fourth
// would wrap onto its own line and read as an orphan.
const MAX_OUTCOMES = 3;
const MAX_LIMITATIONS = 8;
const MAX_ROLE = 80;
const MAX_TLDR = 600;
const MAX_DESCRIPTION = 240;
const MAX_CONTENT_BLOCKS = 20;
const REFERENCE_BLOCK_TYPES = new Set<ProjectReferenceBlockType>([
  "timeline",
  "gallery",
  "architecture",
  "stack",
  "limitations",
]);

/** Keeps ordered entries that have at least a title; trims every field. */
function parseMilestones(raw: unknown): Milestone[] {
  if (!Array.isArray(raw)) return [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  return raw
    .filter(
      (m): m is Record<string, unknown> => typeof m === "object" && m !== null
    )
    .map((m) => ({
      title: str(m.title),
      problem: str(m.problem),
      approach: str(m.approach),
      result: str(m.result),
    }))
    .filter((m) => m.title || m.problem || m.approach || m.result)
    .slice(0, MAX_MILESTONES);
}

/** Keeps entries with a figure; a caption alone has nothing to headline. */
function parseOutcomes(raw: unknown): Outcome[] {
  if (!Array.isArray(raw)) return [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  return raw
    .filter(
      (o): o is Record<string, unknown> => typeof o === "object" && o !== null
    )
    .map((o) => ({ figure: str(o.figure), caption: str(o.caption) }))
    .filter((o) => o.figure)
    .slice(0, MAX_OUTCOMES);
}

function parseProjectBlocks(
  raw: unknown
): { blocks: ProjectBlock[] } | { error: string } {
  // Older clients do not send this field. Preserve the current case-study
  // composition instead of erasing the middle of the page on their next save.
  if (raw === undefined) {
    return { blocks: DEFAULT_PROJECT_BLOCKS.map((block) => ({ ...block })) };
  }
  if (!Array.isArray(raw)) return { error: "Page sections must be a list" };
  if (raw.length > MAX_CONTENT_BLOCKS) {
    return { error: `Page sections are limited to ${MAX_CONTENT_BLOCKS}` };
  }

  const blocks: ProjectBlock[] = [];
  const ids = new Set<string>();
  const references = new Set<ProjectReferenceBlockType>();
  const str = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";

  for (const [index, rawBlock] of raw.entries()) {
    if (typeof rawBlock !== "object" || rawBlock === null) {
      return { error: `Page section ${index + 1} is invalid` };
    }

    const block = rawBlock as Record<string, unknown>;
    const type = str(block.type) as ProjectBlock["type"];
    const allowed =
      type === "text" || type === "image" || REFERENCE_BLOCK_TYPES.has(type);
    if (!allowed)
      return { error: `Page section ${index + 1} has no valid type` };

    let id = str(block.id).slice(0, 80) || `${type}-${index + 1}`;
    if (ids.has(id)) id = `${id}-${index + 1}`;
    ids.add(id);

    const title = str(block.title).slice(0, 120);
    const eyebrow = str(block.eyebrow).slice(0, 120);
    if (!title) return { error: `Page section ${index + 1} needs a title` };

    if (REFERENCE_BLOCK_TYPES.has(type as ProjectReferenceBlockType)) {
      const referenceType = type as ProjectReferenceBlockType;
      if (references.has(referenceType)) {
        return {
          error: `${referenceType} can only appear once in the page sections`,
        };
      }
      references.add(referenceType);
      blocks.push({ id, type: referenceType, title, eyebrow });
      continue;
    }

    if (type === "text") {
      const body = str(block.body).slice(0, 12000);
      blocks.push({ id, type, title, eyebrow, body });
      continue;
    }

    const imageUrl = str(block.image_url);
    const alt = str(block.alt).slice(0, 240);
    const caption = str(block.caption).slice(0, 600);
    if (imageUrl && !isAllowedProjectImageUrl(imageUrl)) {
      return { error: `Image section ${index + 1} needs an uploaded image` };
    }
    if (imageUrl && !alt) {
      return { error: `Image section ${index + 1} needs alternative text` };
    }
    blocks.push({
      id,
      type: "image",
      title,
      eyebrow,
      image_url: imageUrl,
      alt,
      caption,
    });
  }

  return { blocks };
}

function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function isAllowedProjectImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export function parseProjectInput(
  body: unknown
): { data: ProjectInput } | { error: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Invalid body" };
  }
  const b = body as Record<string, unknown>;

  const name = typeof b.name === "string" ? b.name.trim() : "";
  const description =
    typeof b.description === "string" ? b.description.trim() : "";
  const tldr = typeof b.tldr === "string" ? b.tldr.trim() : "";
  const overview = typeof b.overview === "string" ? b.overview.trim() : "";
  const rawTypes = Array.isArray(b.types) ? b.types : [];
  const types = Array.from(
    new Set(
      rawTypes
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 8);
  const coverImageUrl =
    typeof b.cover_image_url === "string" ? b.cover_image_url.trim() : "";
  const coverImageAlt =
    typeof b.cover_image_alt === "string" ? b.cover_image_alt.trim() : "";
  const githubUrl = typeof b.github_url === "string" ? b.github_url.trim() : "";
  const liveUrl = typeof b.live_url === "string" ? b.live_url.trim() : "";
  const rawTech = Array.isArray(b.tech_stack) ? b.tech_stack : [];
  const techStack = Array.from(
    new Set(
      rawTech
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 20);

  const rawGallery = Array.isArray(b.gallery_images) ? b.gallery_images : [];
  const galleryImages = Array.from(
    new Set(
      rawGallery
        .filter((u): u is string => typeof u === "string")
        .map((u) => u.trim())
        .filter(Boolean)
    )
  ).slice(0, 12);
  const rawGalleryAlts = Array.isArray(b.gallery_image_alts)
    ? b.gallery_image_alts
    : [];
  const galleryImageAlts = galleryImages.map((_, index) =>
    typeof rawGalleryAlts[index] === "string"
      ? rawGalleryAlts[index].trim().slice(0, 240)
      : ""
  );

  const milestones = parseMilestones(b.milestones);
  const outcomes = parseOutcomes(b.outcomes);
  const role = typeof b.role === "string" ? b.role.trim() : "";
  const architectureImageUrl =
    typeof b.architecture_image_url === "string"
      ? b.architecture_image_url.trim()
      : "";
  const architectureImageAlt =
    typeof b.architecture_image_alt === "string"
      ? b.architecture_image_alt.trim()
      : "";
  const parsedBlocks = parseProjectBlocks(b.content_blocks);
  if ("error" in parsedBlocks) return parsedBlocks;

  const rawLimitations = Array.isArray(b.limitations) ? b.limitations : [];
  const limitations = rawLimitations
    .filter((l): l is string => typeof l === "string")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, MAX_LIMITATIONS);

  // Blank/absent = not featured. Only small positive ranks are meaningful:
  // the homepage takes the first few by rank.
  const rawRank = b.featured_rank;
  let featuredRank: number | null = null;
  if (rawRank !== null && rawRank !== undefined && rawRank !== "") {
    const n = Number(rawRank);
    if (!Number.isInteger(n) || n < 1 || n > 99) {
      return { error: "Featured rank must be a whole number between 1 and 99" };
    }
    featuredRank = n;
  }

  // Blank/absent = no year shown on the card.
  const rawYear = b.year;
  let year: number | null = null;
  if (rawYear !== null && rawYear !== undefined && rawYear !== "") {
    const n = Number(rawYear);
    if (!Number.isInteger(n) || n < 1970 || n > 2100) {
      return { error: "Year must be a whole number between 1970 and 2100" };
    }
    year = n;
  }

  if (!name) return { error: "Name is required" };
  if (!description) return { error: "Description is required" };
  if (types.length === 0) return { error: "At least one type is required" };
  if (description.length > MAX_DESCRIPTION) {
    return {
      error: `Description is one sentence: ${MAX_DESCRIPTION} characters or fewer`,
    };
  }
  if (tldr.length > MAX_TLDR) {
    return { error: `TLDR must be ${MAX_TLDR} characters or fewer` };
  }
  if (githubUrl && !isValidUrl(githubUrl)) {
    return { error: "GitHub URL must be a valid URL" };
  }
  if (liveUrl && !isValidUrl(liveUrl)) {
    return { error: "Live URL must be a valid URL" };
  }
  if (coverImageUrl && !isValidUrl(coverImageUrl)) {
    return { error: "Cover image URL must be a valid URL" };
  }
  if (coverImageUrl && !coverImageAlt) {
    return { error: "Cover image needs alternative text" };
  }
  if (galleryImages.some((u) => !isValidUrl(u))) {
    return { error: "Gallery image URLs must be valid URLs" };
  }
  if (galleryImages.some((_, index) => !galleryImageAlts[index])) {
    return { error: "Every gallery image needs alternative text" };
  }
  if (milestones.some((m) => !m.title)) {
    return { error: "Every timeline entry needs a title" };
  }
  if (role.length > MAX_ROLE) {
    return { error: `Role must be ${MAX_ROLE} characters or fewer` };
  }
  if (architectureImageUrl && !isValidUrl(architectureImageUrl)) {
    return { error: "Architecture diagram URL must be a valid URL" };
  }
  if (architectureImageUrl && !architectureImageAlt) {
    return { error: "Architecture diagram needs alternative text" };
  }

  return {
    data: {
      name,
      description,
      tldr,
      overview,
      types,
      tech_stack: techStack,
      cover_image_url: coverImageUrl,
      cover_image_alt: coverImageAlt.slice(0, 240),
      gallery_images: galleryImages,
      gallery_image_alts: galleryImageAlts,
      milestones,
      role,
      outcomes,
      limitations,
      architecture_image_url: architectureImageUrl,
      architecture_image_alt: architectureImageAlt.slice(0, 240),
      content_blocks: parsedBlocks.blocks,
      github_url: githubUrl,
      live_url: liveUrl || null,
      featured_rank: featuredRank,
      year,
      is_public: b.is_public !== false,
    },
  };
}
