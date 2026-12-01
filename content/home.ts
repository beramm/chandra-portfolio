import { experience } from "@/content/about";

/**
 * Homepage copy.
 *
 * Roles, orgs, and dates come from `content/about.ts` so the two pages cannot
 * drift. The homepage renders the career as a scannable table rather than a
 * bulleted timeline, so each entry carries a one-line focus, a location, and a
 * a local organisation mark.
 *
 * No em dashes in visible copy.
 */

export const intro =
  "TensorFlow Developer certified, with a background in machine learning and a real crush on AI. That got me onto an R&D team as an AI Engineer, improving response times for AI assistants and roughly halving an itinerary's running cost, then shipping full-stack apps on Google Cloud. Now at the Apple Developer Academy Bali, picking up the AI and ML frameworks that come with iOS.";

export type TimelineEntry = {
  title: string;
  org: string;
  /** Optional trailing qualifier, set in lighter ink after the org. */
  orgNote?: string;
  period: string;
  /** One line. What the role actually was, not a list of what it did. */
  focus: string;
  location: string;
  logo: string;
  logoAlt: string;
  orgUrl: string;
};

/** "Mar 2026 — Present" -> "Mar 2026 to Present". Dashes read as ranges here. */
function toWords(period: string): string {
  return period.replace(/\s*[—–-]\s*/g, " to ");
}

/** Drops the trailing city off "PT. Sinergi Merah Putih, Yogyakarta". */
function orgName(org: string): string {
  return org.split(",")[0].trim();
}

const [academy, aiEngineer, bangkit] = experience;

/** Newest first. Education remains on /about rather than in this role list. */
export const timeline: TimelineEntry[] = [
  {
    title: academy.title,
    org: academy.org,
    period: toWords(academy.period),
    focus: "Challenge-based iOS product development",
    location: "Denpasar, Bali",
    logo: "/logos/apple-developer-academy-binus.png",
    logoAlt: "Apple Developer Academy at BINUS logo",
    orgUrl: "https://developeracademy.apps.binus.ac.id/bali/",
  },
  {
    title: aiEngineer.title,
    org: orgName(aiEngineer.org),
    period: toWords(aiEngineer.period),
    focus: "LLM systems, R&D team",
    location: "Yogyakarta",
    logo: "/logos/sinergi-merah-putih.png",
    logoAlt: "PT Sinergi Merah Putih logo",
    orgUrl: "https://www.sinergimp.co.id/",
  },
  {
    title: bangkit.title,
    org: "Bangkit Academy",
    orgNote: "Google, Tokopedia, Gojek, Traveloka",
    period: toWords(bangkit.period),
    focus: "Google-led career program, Machine Learning path",
    location: "Remote, Indonesia",
    logo: "/logos/bangkit-academy.png",
    logoAlt: "Bangkit Academy logo",
    orgUrl: "https://grow.google/intl/id_id/ai-skills/",
  },
];

export const contact = {
  name: "Bram Raiskay Chandra",
  location: "Bali, Indonesia",
  email: "bramraysky232@gmail.com",
  linkedin: "https://www.linkedin.com/in/bram-raiskay-chandra-454580246/",
  github: "https://github.com/beramm",
};
