"use client";

import Image from "next/image";
import { useState } from "react";
import {
  PROJECT_BLOCK_LABELS,
  createProjectBlock,
  type ProjectBlock,
  type ProjectReferenceBlockType,
} from "@/lib/project-blocks";

const BLOCK_TYPES: ProjectBlock["type"][] = [
  "text",
  "image",
  "timeline",
  "gallery",
  "architecture",
  "stack",
  "limitations",
];

const REFERENCE_TYPES = new Set<ProjectReferenceBlockType>([
  "timeline",
  "gallery",
  "architecture",
  "stack",
  "limitations",
]);

type Props = {
  value: ProjectBlock[];
  onChange: (blocks: ProjectBlock[]) => void;
  onUpload: (file: File) => Promise<string>;
};

const inputClass =
  "mt-1 w-full rounded border border-border bg-card px-3 py-2 text-foreground outline-none focus:border-accent";

function nextId(type: ProjectBlock["type"]) {
  return `${type}-${crypto.randomUUID()}`;
}

function canPreview(url: string) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export default function ProjectBlocksInput({
  value,
  onChange,
  onUpload,
}: Props) {
  const [newType, setNewType] = useState<ProjectBlock["type"]>("text");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const usedReferenceTypes = new Set(
    value
      .map((block) => block.type)
      .filter((type): type is ProjectReferenceBlockType =>
        REFERENCE_TYPES.has(type as ProjectReferenceBlockType)
      )
  );
  const availableTypes = BLOCK_TYPES.filter(
    (type) =>
      !REFERENCE_TYPES.has(type as ProjectReferenceBlockType) ||
      !usedReferenceTypes.has(type as ProjectReferenceBlockType)
  );
  const selectedType = availableTypes.includes(newType)
    ? newType
    : (availableTypes[0] ?? "text");

  function updateBlock(index: number, block: ProjectBlock) {
    onChange(value.map((current, i) => (i === index ? block : current)));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function addBlock() {
    onChange([
      ...value,
      createProjectBlock(selectedType, nextId(selectedType)),
    ]);
  }

  async function uploadImage(index: number, block: ProjectBlock, file: File) {
    if (block.type !== "image") return;
    setUploadError(null);
    setUploadingId(block.id);
    try {
      const imageUrl = await onUpload(file);
      updateBlock(index, { ...block, image_url: imageUrl });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div className="mt-2 space-y-3">
      {value.length === 0 && (
        <p className="rounded border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
          This project has no body sections. Its masthead and results still
          render normally.
        </p>
      )}

      {value.map((block, index) => (
        <fieldset
          key={block.id}
          className="rounded-lg border border-border bg-card p-4"
        >
          <legend className="px-1 text-sm font-medium text-foreground">
            {index + 1}. {PROJECT_BLOCK_LABELS[block.type]}
          </legend>

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => moveBlock(index, -1)}
              className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              Move up
            </button>
            <button
              type="button"
              disabled={index === value.length - 1}
              onClick={() => moveBlock(index, 1)}
              className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              Move down
            </button>
            <button
              type="button"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-red-500 hover:text-red-500"
            >
              Remove
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm text-muted-foreground">
              Section title *
              <input
                required
                value={block.title}
                maxLength={120}
                onChange={(event) =>
                  updateBlock(index, { ...block, title: event.target.value })
                }
                className={inputClass}
              />
            </label>
            <label className="block text-sm text-muted-foreground">
              Small label (optional)
              <input
                value={block.eyebrow}
                maxLength={120}
                onChange={(event) =>
                  updateBlock(index, { ...block, eyebrow: event.target.value })
                }
                placeholder="Blank uses the automatic label"
                className={inputClass}
              />
            </label>
          </div>

          {block.type === "text" && (
            <label className="mt-3 block text-sm text-muted-foreground">
              Content *
              <textarea
                required
                rows={7}
                value={block.body}
                onChange={(event) =>
                  updateBlock(index, { ...block, body: event.target.value })
                }
                placeholder="Blank lines start a new paragraph."
                className={inputClass}
              />
            </label>
          )}

          {block.type === "image" && (
            <div className="mt-3 space-y-3">
              <label className="block text-sm text-muted-foreground">
                Image *
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void uploadImage(index, block, file);
                  }}
                  className="mt-1 block w-full text-sm text-muted-foreground file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-foreground"
                />
              </label>
              {uploadingId === block.id && (
                <p className="text-xs text-muted-foreground">
                  Uploading image…
                </p>
              )}
              <label className="block text-sm text-muted-foreground">
                Alternative text *
                <input
                  required
                  value={block.alt}
                  maxLength={240}
                  onChange={(event) =>
                    updateBlock(index, { ...block, alt: event.target.value })
                  }
                  placeholder="Describe what the image communicates"
                  className={inputClass}
                />
              </label>
              <label className="block text-sm text-muted-foreground">
                Caption (optional)
                <textarea
                  rows={2}
                  value={block.caption}
                  maxLength={600}
                  onChange={(event) =>
                    updateBlock(index, {
                      ...block,
                      caption: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </label>
              {canPreview(block.image_url) && (
                <div className="space-y-2">
                  <Image
                    src={block.image_url}
                    alt=""
                    width={480}
                    height={300}
                    className="h-auto max-h-64 w-full rounded border border-border object-contain"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock(index, { ...block, image_url: "" })
                    }
                    className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-red-500 hover:text-red-500"
                  >
                    Remove image
                  </button>
                </div>
              )}
            </div>
          )}

          {REFERENCE_TYPES.has(block.type as ProjectReferenceBlockType) && (
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              This section uses the matching project fields above. It hides
              automatically when those fields are empty.
            </p>
          )}
        </fieldset>
      ))}

      {uploadError && <p className="text-sm text-red-500">{uploadError}</p>}

      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed border-border p-3">
        <label className="min-w-56 flex-1 text-sm text-muted-foreground">
          Add a section
          <select
            value={selectedType}
            onChange={(event) =>
              setNewType(event.target.value as ProjectBlock["type"])
            }
            className={inputClass}
          >
            {availableTypes.map((type) => (
              <option key={type} value={type}>
                {PROJECT_BLOCK_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={addBlock}
          className="rounded-full border border-border px-4 py-2 text-sm text-foreground hover:border-accent"
        >
          Add section
        </button>
      </div>
    </div>
  );
}
