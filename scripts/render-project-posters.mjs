import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const source = path.join(projectRoot, "prototypes/project-posters-v3.html");
const outputDir = path.join(projectRoot, "public/projects/posters");
const tempDir = path.join(projectRoot, ".next-verify/poster-renders");

const posters = [
  ["ai-travel-itinerary", "ai-travel-itinerary-poster.jpg"],
  ["katamata", "katamata-poster-v3.jpg"],
  ["ai-home-companion", "ai-home-companion-poster-v2.jpg"],
  [
    "australian-company-profile-website",
    "cutting-edge-correction-poster-v3.jpg",
  ],
  ["ai-yoga-instructor", "yogain-poster-v2.jpg"],
  ["rice-leaf-disease-classification", "rice-leaf-disease-poster-v2.jpg"],
  ["ai-transaction-tracker", "ai-transaction-tracker-poster-v2.jpg"],
];

mkdirSync(tempDir, { recursive: true });
mkdirSync(outputDir, { recursive: true });

for (const [slug, filename] of posters) {
  const png = path.join(tempDir, `${slug}.png`);
  const url = `${new URL(`file://${source}`).href}?poster=${slug}`;

  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "--force-device-scale-factor=1",
    "--window-size=2400,1800",
    "--virtual-time-budget=2500",
    `--screenshot=${png}`,
    url,
  ]);

  await sharp(png)
    .resize(2400, 1800, { fit: "fill" })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(path.join(outputDir, filename));
}

rmSync(tempDir, { recursive: true, force: true });
console.log(`Rendered ${posters.length} posters to ${outputDir}`);
