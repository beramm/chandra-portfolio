const ACRONYMS = new Set(["ai", "ml", "api", "ui", "ux", "llm", "ios", "gcp"]);

// Types whose display form isn't just word-capitalised, keyed by the raw value.
const TYPE_LABELS: Record<string, string> = {
  "ai-ml": "AI/ML",
};

/** Display-only: "ml-deep-learning" -> "ML Deep Learning". Raw values stay in URLs/DB. */
export function formatType(type: string): string {
  const label = TYPE_LABELS[type.trim().toLowerCase()];
  if (label) return label;

  return type
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) =>
      ACRONYMS.has(w.toLowerCase())
        ? w.toUpperCase()
        : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(" ");
}

/**
 * Splits stored prose into paragraphs on blank lines, joining the hard line
 * breaks inside each one. Descriptions are often pasted already wrapped at
 * ~75 chars; honouring those breaks re-wraps them against the column and
 * leaves orphan words mid-sentence.
 */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}
