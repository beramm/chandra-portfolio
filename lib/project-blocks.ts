/**
 * Ordered sections for the flexible middle of a project case study.
 *
 * Reference blocks reuse the project's existing structured fields. Text and
 * image blocks carry their own content and can be repeated. The masthead,
 * outcome strip, and onward navigation intentionally stay outside this model.
 */
export type ProjectReferenceBlockType =
  "timeline" | "gallery" | "architecture" | "stack" | "limitations";

export type ProjectReferenceBlock = {
  id: string;
  type: ProjectReferenceBlockType;
  title: string;
  /** Blank uses the section's contextual default, such as "3 steps". */
  eyebrow: string;
};

export type ProjectTextBlock = {
  id: string;
  type: "text";
  title: string;
  eyebrow: string;
  body: string;
};

export type ProjectImageBlock = {
  id: string;
  type: "image";
  title: string;
  eyebrow: string;
  image_url: string;
  alt: string;
  caption: string;
};

export type ProjectBlock =
  ProjectReferenceBlock | ProjectTextBlock | ProjectImageBlock;

export const PROJECT_BLOCK_LABELS: Record<ProjectBlock["type"], string> = {
  text: "Text",
  image: "Image",
  timeline: "Problem-solving timeline",
  gallery: "Gallery photos",
  architecture: "Architecture diagram",
  stack: "Tech stack",
  limitations: "Limitations",
};

export const DEFAULT_PROJECT_BLOCKS: ProjectBlock[] = [
  {
    id: "timeline",
    type: "timeline",
    title: "How I solved it.",
    eyebrow: "",
  },
  {
    id: "gallery",
    type: "gallery",
    title: "From the build.",
    eyebrow: "",
  },
  {
    id: "architecture",
    type: "architecture",
    title: "Architecture.",
    eyebrow: "Pipeline, one pass",
  },
  {
    id: "limitations",
    type: "limitations",
    title: "Limitations.",
    eyebrow: "What it does not do",
  },
  {
    id: "reflection",
    type: "text",
    title: "Reflection.",
    eyebrow: "What I learned",
    body: "",
  },
  {
    id: "stack",
    type: "stack",
    title: "Stack.",
    eyebrow: "Named exactly as it ships",
  },
];

export function createProjectBlock(
  type: ProjectBlock["type"],
  id: string
): ProjectBlock {
  const reference = DEFAULT_PROJECT_BLOCKS.find((block) => block.type === type);
  if (reference) return { ...reference, id };

  if (type === "image") {
    return {
      id,
      type,
      title: "Project image.",
      eyebrow: "",
      image_url: "",
      alt: "",
      caption: "",
    };
  }

  return {
    id,
    type: "text",
    title: "Project note.",
    eyebrow: "",
    body: "",
  };
}
