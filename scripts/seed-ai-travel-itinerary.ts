/**
 * Publishes the AI Travel Itinerary case study and its public-safe diagrams.
 *
 * The operation is idempotent: Blob paths are versioned and overwritten with
 * the same source assets, while the database row is upserted by slug.
 *
 * Run with: npm run seed:ai-travel-itinerary
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { config } from "dotenv";
import type { Milestone, Outcome } from "../lib/db";
import type { ProjectBlock } from "../lib/project-blocks";

config({ path: ".env.local" });

const slug = "ai-travel-itinerary";
const projectRoot = process.cwd();

const description =
  "An event-driven AI travel service that generates, edits, and enriches grounded itineraries while caching expensive place discovery.";

const tldr =
  "AI Travel Itinerary turns trip constraints into grounded, editable plans with Gemini agents, Google Places data, semantic caching, and reliable background jobs.";

const overview =
  "AI Travel Itinerary is a production backend for generating and editing personalized travel plans. It receives work through Google Cloud Pub/Sub, coordinates Gemini agents for trip structure and enrichment, retrieves places through a Milvus-first cache with Google Places fallback, and persists the finished itinerary to MySQL. I owned the itinerary-generation feature and the reliability work around it, then expanded the service with transit calculation, place and day edits, airport fallback handling, and a resumable monthly destination-trend pipeline.";

const role = "AI & Backend Engineer · Sole feature owner · Ongoing";

const milestones: Milestone[] = [
  {
    title: "Reducing itinerary cost and model work",
    problem:
      "Repeated place discovery and long prompt pipelines increased the amount of billable work required for each itinerary.",
    approach:
      "I introduced Milvus semantic retrieval ahead of Google Places, validated cached candidates against the current trip, and moved deterministic work out of the model path.",
    result:
      "Per-itinerary cost fell by roughly 50%, while keeping deterministic work outside the model path made the generation flow easier to validate.",
  },
  {
    title: "Making background jobs finish exactly once",
    problem:
      "Timeouts and retries could race with itinerary persistence, leaving the service at risk of duplicate work, partial success, or a repeated token refund.",
    approach:
      "I removed an internal HTTP boundary, added idempotency guards, and finalized success, failure, refunds, usage history, and notifications through checked database transactions.",
    result:
      "Every supported job now follows one lifecycle, late results cannot overwrite terminal failures, and a failed paid job can be refunded only once.",
  },
  {
    title: "Keeping itinerary edits coherent",
    problem:
      "Adding days, changing hotels, and recalculating transit affected connected records across the itinerary; updating only one place could leave checkout legs or activity pairs inconsistent.",
    approach:
      "I added explicit mapping and validation layers for place references, mirrored hotel changes across adjacent days, and verified transit responses before committing them.",
    result:
      "Edits preserve the itinerary's connected structure, including airport fallbacks, hotel transitions, and route-specific transit legs.",
  },
  {
    title: "Researching demand before a traveller asks",
    problem:
      "Fresh destination trends require grounded research and Places lookups, both billable and vulnerable to interruption when run as one long monthly task.",
    approach:
      "I built a monthly worker with deterministic country rotation, bounded grounding and query budgets, confidence validation, checkpointed selection, cache-first lookup, and retry-safe persistence.",
    result:
      "The worker can resume without repeating completed billable steps and warms the same candidate cache used by live itinerary generation.",
  },
];

const outcomes: Outcome[] = [
  {
    figure: "~50%",
    caption: "Lower per-itinerary cost after Milvus semantic caching",
  },
];

const limitations = [
  "Itinerary quality still depends on generated model output and third-party place data; deterministic validation reduces bad states but cannot guarantee every recommendation.",
  "The production service and its repository are private, so the portfolio exposes system diagrams and implementation outcomes rather than a public demo or source link.",
  "The monthly trend refresh depends on deployment runtime availability and reviewed country-priority data before each rollout.",
];

const reflection =
  "The difficult part was not adding another agent. It was deciding which work deserved a model and which work needed ordinary application guarantees. Moving repeatable formatting, lifecycle decisions, and consistency checks into backend code made the system cheaper and easier to reason about. The same lesson shaped the monthly trend worker: checkpoint before a billable boundary, make retries reuse that decision, and keep the AI step inside a deterministic contract. The next cost frontier is to measure spend at each generation stage, expand validated Milvus cache coverage, handle formatting and simple edits deterministically, route bounded classification and validation tasks to smaller models, and reserve the largest model and paid Places calls for decisions that truly need them. Any further savings should be evaluated alongside itinerary quality so a cheaper plan does not become a worse one.";

const contentBlocks: ProjectBlock[] = [
  {
    id: "timeline",
    type: "timeline",
    title: "How I solved it.",
    eyebrow: "4 production problems",
  },
  {
    id: "architecture",
    type: "architecture",
    title: "Architecture.",
    eyebrow: "Events, agents, cache, persistence",
  },
  {
    id: "gallery",
    type: "gallery",
    title: "From the build.",
    eyebrow: "Agent, lifecycle, and trend flows",
  },
  {
    id: "limitations",
    type: "limitations",
    title: "Limitations.",
    eyebrow: "What the case study does not claim",
  },
  {
    id: "reflection",
    type: "text",
    title: "Reflection.",
    eyebrow: "What I learned",
    body: reflection,
  },
  {
    id: "stack",
    type: "stack",
    title: "Stack.",
    eyebrow: "Named exactly as it ships",
  },
];

const imageAssets = [
  {
    key: "cover",
    pathname: "projects/ai-travel-itinerary/v3/cover.jpg",
    localPath: "public/projects/posters/ai-travel-itinerary-poster.jpg",
    contentType: "image/jpeg",
  },
  {
    key: "architecture",
    pathname: "projects/ai-travel-itinerary/v1/system-architecture.webp",
    localPath: "public/projects/ai-travel-itinerary/system-architecture.webp",
    contentType: "image/webp",
  },
  {
    key: "agentFlow",
    pathname: "projects/ai-travel-itinerary/v1/agent-flow.webp",
    localPath: "public/projects/ai-travel-itinerary/agent-flow.webp",
    contentType: "image/webp",
  },
  {
    key: "workerLifecycle",
    pathname: "projects/ai-travel-itinerary/v1/worker-lifecycle.webp",
    localPath: "public/projects/ai-travel-itinerary/worker-lifecycle.webp",
    contentType: "image/webp",
  },
  {
    key: "monthlyTrend",
    pathname: "projects/ai-travel-itinerary/v1/monthly-trend.webp",
    localPath: "public/projects/ai-travel-itinerary/monthly-trend.webp",
    contentType: "image/webp",
  },
] as const;

type AssetKey = (typeof imageAssets)[number]["key"];

const asPgArray = (value: string[]) => value as unknown as string;

async function uploadAssets(): Promise<Record<AssetKey, string>> {
  const uploaded = {} as Record<AssetKey, string>;

  for (const asset of imageAssets) {
    const body = await readFile(path.join(projectRoot, asset.localPath));
    const blob = await put(asset.pathname, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: asset.contentType,
    });
    uploaded[asset.key] = blob.url;
  }

  return uploaded;
}

async function main() {
  if (!process.env.POSTGRES_URL || !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "POSTGRES_URL and BLOB_READ_WRITE_TOKEN are required. Run `vercel env pull .env.local` first."
    );
  }

  const images = await uploadAssets();
  const galleryImages = [
    images.agentFlow,
    images.workerLifecycle,
    images.monthlyTrend,
  ];
  const galleryAlts = [
    "Agent flow from trip request through feasibility, cached place retrieval, itinerary generation, distance, preparation, and budget agents",
    "Background job lifecycle from Pub/Sub acknowledgement through idempotent execution, transactional success, or one-time refund",
    "Monthly trend pipeline from country acquisition and grounded research through bounded query selection and Milvus cache warming",
  ];
  const techStack = [
    "Python",
    "FastAPI",
    "Gemini",
    "Google Maps",
    "MySQL",
    "Milvus",
    "Google Cloud Pub/Sub",
    "Cloud Run",
  ];
  const types = ["ai-ml", "backend"];

  const { sql } = await import("@vercel/postgres");
  const result = await sql`
    INSERT INTO projects (
      name, slug, description, type, tldr, overview, types, tech_stack,
      cover_image_url, cover_image_alt, gallery_images, gallery_image_alts,
      milestones, role, outcomes, limitations, architecture_image_url,
      architecture_image_alt, content_blocks, github_url, live_url,
      featured_rank, year, is_public
    ) VALUES (
      ${"AI Travel Itinerary"}, ${slug}, ${description}, ${"ai-ml"}, ${tldr},
      ${overview}, ${asPgArray(types)}, ${asPgArray(techStack)}, ${images.cover},
      ${"AI Travel Itinerary poster showing connected destination photographs across a travel map with measured cost reduction and automated test coverage"},
      ${asPgArray(galleryImages)}, ${asPgArray(galleryAlts)},
      ${JSON.stringify(milestones)}::jsonb, ${role},
      ${JSON.stringify(outcomes)}::jsonb, ${asPgArray(limitations)},
      ${images.architecture},
      ${"System architecture showing Pub/Sub dispatch, background lifecycle workers, Gemini agents, Milvus-first candidate retrieval, and MySQL persistence"},
      ${JSON.stringify(contentBlocks)}::jsonb, ${""}, ${null}, ${null},
      ${2026}, ${true}
    )
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      type = EXCLUDED.type,
      tldr = EXCLUDED.tldr,
      overview = EXCLUDED.overview,
      types = EXCLUDED.types,
      tech_stack = EXCLUDED.tech_stack,
      cover_image_url = EXCLUDED.cover_image_url,
      cover_image_alt = EXCLUDED.cover_image_alt,
      gallery_images = EXCLUDED.gallery_images,
      gallery_image_alts = EXCLUDED.gallery_image_alts,
      milestones = EXCLUDED.milestones,
      role = EXCLUDED.role,
      outcomes = EXCLUDED.outcomes,
      limitations = EXCLUDED.limitations,
      architecture_image_url = EXCLUDED.architecture_image_url,
      architecture_image_alt = EXCLUDED.architecture_image_alt,
      content_blocks = EXCLUDED.content_blocks,
      github_url = EXCLUDED.github_url,
      live_url = EXCLUDED.live_url,
      featured_rank = EXCLUDED.featured_rank,
      year = EXCLUDED.year,
      is_public = EXCLUDED.is_public,
      updated_at = now()
    RETURNING slug, name, is_public, year
  `;

  console.log("Published:", result.rows[0]);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
