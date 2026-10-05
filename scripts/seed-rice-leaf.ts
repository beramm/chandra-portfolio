/**
 * One-off: fills the four case-study columns on the Rice Leaf Disease row so
 * the rebuilt /projects/[slug] has a real record to render against.
 *
 * Every value below is derived from what that row already stores (120 images,
 * 40 per class, EfficientNet-B7 at 83% against VGG-16 at 75%, three diseases).
 * Nothing here is invented, and all of it is editable from /admin afterwards.
 *
 * `architecture_image_url` is deliberately left alone: the diagram is an upload,
 * not text, so it belongs to the admin form.
 *
 * Run with: npx tsx scripts/seed-rice-leaf.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });

const SLUG = "rice-leaf-disease-classification";

const role = "Solo build";

const outcomes = [
  { figure: "83%", caption: "Test accuracy, EfficientNet-B7" },
  { figure: "+8 pts", caption: "Over the VGG-16 baseline" },
  { figure: "3", caption: "Disease classes separated" },
];

const limitations = [
  "Trained on 120 labelled images, 40 per class. Field photographs carry glare, motion blur and partial leaves, none of which are in that distribution.",
  "Three classes only. A leaf carrying any other disease is still confidently assigned one of Brown Spot, Bacterial Leaf Blight or Leaf Smut.",
  "83% is a held-out test number on a curated set, not a field accuracy. It has not been validated against photographs taken by the people who would use it.",
  "EfficientNet-B7 is heavy. Nothing has been quantised or profiled for on-device inference, which is where a diagnosis in a paddy field would have to run.",
];

async function main() {
  if (!process.env.POSTGRES_URL) {
    console.error(
      "POSTGRES_URL is not set. Run `vercel env pull .env.local` first."
    );
    process.exit(1);
  }

  const { sql } = await import("@vercel/postgres");

  const { rows } = await sql`
    UPDATE projects
    SET role = ${role},
        outcomes = ${JSON.stringify(outcomes)}::jsonb,
        limitations = ${limitations as unknown as string},
        updated_at = now()
    WHERE slug = ${SLUG}
    RETURNING slug, role, outcomes, limitations
  `;

  if (rows.length === 0) {
    console.error(`No project with slug "${SLUG}".`);
    process.exit(1);
  }

  console.log("Seeded:", JSON.stringify(rows[0], null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
