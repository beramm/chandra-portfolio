import type { Milestone } from "@/lib/db";

export type ProjectInput = {
  name: string;
  description: string;
  tldr: string;
  type: string;
  tech_stack: string[];
  cover_image_url: string;
  gallery_images: string[];
  milestones: Milestone[];
  github_url: string;
  live_url: string | null;
  featured_rank: number | null;
};

const MAX_MILESTONES = 12;
const MAX_TLDR = 300;

/** Keeps ordered entries that have at least a title; trims every field. */
function parseMilestones(raw: unknown): Milestone[] {
  if (!Array.isArray(raw)) return [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  return raw
    .filter((m): m is Record<string, unknown> => typeof m === "object" && m !== null)
    .map((m) => ({
      title: str(m.title),
      problem: str(m.problem),
      approach: str(m.approach),
      result: str(m.result),
    }))
    .filter((m) => m.title || m.problem || m.approach || m.result)
    .slice(0, MAX_MILESTONES);
}

function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseProjectInput(
  body: unknown,
): { data: ProjectInput } | { error: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Invalid body" };
  }
  const b = body as Record<string, unknown>;

  const name = typeof b.name === "string" ? b.name.trim() : "";
  const description =
    typeof b.description === "string" ? b.description.trim() : "";
  const tldr = typeof b.tldr === "string" ? b.tldr.trim() : "";
  const type = typeof b.type === "string" ? b.type.trim() : "";
  const coverImageUrl =
    typeof b.cover_image_url === "string" ? b.cover_image_url.trim() : "";
  const githubUrl = typeof b.github_url === "string" ? b.github_url.trim() : "";
  const liveUrl = typeof b.live_url === "string" ? b.live_url.trim() : "";
  const rawTech = Array.isArray(b.tech_stack) ? b.tech_stack : [];
  const techStack = Array.from(
    new Set(
      rawTech
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ).slice(0, 20);

  const rawGallery = Array.isArray(b.gallery_images) ? b.gallery_images : [];
  const galleryImages = Array.from(
    new Set(
      rawGallery
        .filter((u): u is string => typeof u === "string")
        .map((u) => u.trim())
        .filter(Boolean),
    ),
  ).slice(0, 12);

  const milestones = parseMilestones(b.milestones);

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

  if (!name) return { error: "Name is required" };
  if (!description) return { error: "Description is required" };
  if (!type) return { error: "Type is required" };
  if (tldr.length > MAX_TLDR) {
    return { error: `TLDR must be ${MAX_TLDR} characters or fewer` };
  }
  if (!githubUrl || !isValidUrl(githubUrl)) {
    return { error: "A valid GitHub URL is required" };
  }
  if (liveUrl && !isValidUrl(liveUrl)) {
    return { error: "Live URL must be a valid URL" };
  }
  if (coverImageUrl && !isValidUrl(coverImageUrl)) {
    return { error: "Cover image URL must be a valid URL" };
  }
  if (galleryImages.some((u) => !isValidUrl(u))) {
    return { error: "Gallery image URLs must be valid URLs" };
  }
  if (milestones.some((m) => !m.title)) {
    return { error: "Every timeline entry needs a title" };
  }

  return {
    data: {
      name,
      description,
      tldr,
      type,
      tech_stack: techStack,
      cover_image_url: coverImageUrl,
      gallery_images: galleryImages,
      milestones,
      github_url: githubUrl,
      live_url: liveUrl || null,
      featured_rank: featuredRank,
    },
  };
}
