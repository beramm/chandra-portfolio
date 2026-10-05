"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Milestone, Outcome, Project } from "@/lib/db";
import {
  DEFAULT_PROJECT_BLOCKS,
  type ProjectBlock,
} from "@/lib/project-blocks";
import TechStackInput from "@/components/admin/TechStackInput";
import MilestonesInput from "@/components/admin/MilestonesInput";
import OutcomesInput from "@/components/admin/OutcomesInput";
import ProjectBlocksInput from "@/components/admin/ProjectBlocksInput";

const SEED_TYPES = ["website", "ai-ml", "app-development"];

type Props = {
  project?: Project;
  existingTypes?: string[];
  existingTech?: string[];
};

export default function ProjectForm({
  project,
  existingTypes = [],
  existingTech = [],
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(project);

  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [tldr, setTldr] = useState(project?.tldr ?? "");
  const [overview, setOverview] = useState(project?.overview ?? "");
  const [types, setTypes] = useState<string[]>(project?.types ?? []);
  const [techStack, setTechStack] = useState<string[]>(
    project?.tech_stack ?? []
  );
  const [githubUrl, setGithubUrl] = useState(project?.github_url ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.live_url ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    project?.cover_image_url ?? ""
  );
  const [coverImageAlt, setCoverImageAlt] = useState(
    project?.cover_image_alt ?? ""
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    project?.gallery_images ?? []
  );
  const [galleryImageAlts, setGalleryImageAlts] = useState<string[]>(
    project?.gallery_image_alts ?? []
  );
  const [milestones, setMilestones] = useState<Milestone[]>(
    project?.milestones ?? []
  );
  const [role, setRole] = useState(project?.role ?? "");
  const [outcomes, setOutcomes] = useState<Outcome[]>(project?.outcomes ?? []);
  // Edited as one textarea, one caveat per line, and stored as text[]. A
  // repeatable-row editor would be heavier than the content needs.
  const [limitations, setLimitations] = useState(
    (project?.limitations ?? []).join("\n")
  );
  const [architectureImageUrl, setArchitectureImageUrl] = useState(
    project?.architecture_image_url ?? ""
  );
  const [architectureImageAlt, setArchitectureImageAlt] = useState(
    project?.architecture_image_alt ?? ""
  );
  const [contentBlocks, setContentBlocks] = useState<ProjectBlock[]>(
    project?.content_blocks ??
      DEFAULT_PROJECT_BLOCKS.map((block) => ({ ...block }))
  );
  const [featuredRank, setFeaturedRank] = useState(
    project?.featured_rank != null ? String(project.featured_rank) : ""
  );
  const [year, setYear] = useState(
    project?.year != null ? String(project.year) : ""
  );
  const [isPublic, setIsPublic] = useState(project?.is_public ?? true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Upload failed");
    return body.url;
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      setCoverImageUrl(await uploadFile(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleArchitectureUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      setArchitectureImageUrl(await uploadFile(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    e.target.value = "";
    setError(null);
    setUploading(true);
    try {
      for (const file of files) {
        const url = await uploadFile(file);
        setGalleryImages((prev) =>
          prev.includes(url) ? prev : [...prev, url]
        );
        setGalleryImageAlts((prev) => [...prev, ""]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleContentImageUpload(file: File): Promise<string> {
    setError(null);
    setUploading(true);
    try {
      return await uploadFile(file);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      throw err;
    } finally {
      setUploading(false);
    }
  }

  function removeGalleryImage(index: number) {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
    setGalleryImageAlts((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (types.length === 0) {
      setError("Pick at least one type");
      return;
    }

    // Server drops blank-only entries, but a filled step missing its title is
    // a 400 — catch it here so the fix is obvious.
    const untitled = milestones.findIndex(
      (m) => !m.title.trim() && (m.problem || m.approach || m.result)
    );
    if (untitled !== -1) {
      setError(`Timeline step ${untitled + 1} needs a title`);
      return;
    }

    // Same reasoning as the milestone check above: the server drops an outcome
    // with no figure, so a filled caption would vanish without explanation.
    const figureless = outcomes.findIndex(
      (o) => !o.figure.trim() && o.caption.trim()
    );
    if (figureless !== -1) {
      setError(`Result ${figureless + 1} needs a figure`);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        tldr,
        overview,
        types,
        tech_stack: techStack,
        cover_image_url: coverImageUrl,
        cover_image_alt: coverImageAlt,
        gallery_images: galleryImages,
        gallery_image_alts: galleryImageAlts,
        milestones,
        role,
        outcomes,
        limitations: limitations
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        architecture_image_url: architectureImageUrl,
        architecture_image_alt: architectureImageAlt,
        content_blocks: contentBlocks,
        github_url: githubUrl,
        live_url: liveUrl || null,
        featured_rank: featuredRank.trim() === "" ? null : Number(featuredRank),
        year: year.trim() === "" ? null : Number(year),
        is_public: isPublic,
      };
      const res = await fetch(
        isEdit ? `/api/projects/${project!.id}` : "/api/projects",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      // A crashed route hands back an HTML error page, and parsing that threw a
      // raw JSON error ("The string did not match the expected pattern." in
      // Safari) with no hint of what actually failed. Fall back to the status.
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error ?? `Save failed (${res.status})`);
      }
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded border border-border bg-card px-3 py-2 text-foreground outline-none focus:border-accent";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block text-sm text-muted-foreground">
        Name *
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block text-sm text-muted-foreground">
        Description * (one sentence)
        <textarea
          required
          rows={2}
          maxLength={240}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="One sentence saying what this project is"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Shown on the /projects cards. {240 - description.length} characters
          left.
        </span>
      </label>

      <label className="block text-sm text-muted-foreground">
        TLDR (homepage highlight, one paragraph)
        <textarea
          rows={4}
          maxLength={600}
          value={tldr}
          onChange={(e) => setTldr(e.target.value)}
          placeholder="A paragraph a recruiter can read in ten seconds"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Only needed if this project is featured on the homepage.{" "}
          {600 - tldr.length} characters left. Blank falls back to the
          description.
        </span>
      </label>

      <label className="block text-sm text-muted-foreground">
        Overview (full write-up)
        <textarea
          rows={8}
          value={overview}
          onChange={(e) => setOverview(e.target.value)}
          placeholder="The long version. Blank lines start a new paragraph."
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Shown on the project detail page. Blank falls back to the description.
        </span>
      </label>

      <label className="block text-sm text-muted-foreground">
        Role (optional)
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          maxLength={80}
          placeholder="Solo build, 3 weeks"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          How the work was staffed and how long it ran. Sits beside the type and
          year on the project page. Leave blank to hide it.
        </span>
      </label>

      <fieldset className="text-sm text-muted-foreground">
        <legend>Type * (pick as many as apply)</legend>
        <TechStackInput
          value={types}
          onChange={setTypes}
          suggestions={existingTypes}
          seed={SEED_TYPES}
          addLabel="+ add type"
          addPlaceholder="new type, press Enter"
        />
      </fieldset>

      <fieldset className="text-sm text-muted-foreground">
        <legend>Tech stack</legend>
        <TechStackInput
          value={techStack}
          onChange={setTechStack}
          suggestions={existingTech}
        />
      </fieldset>

      <label className="block text-sm text-muted-foreground">
        Cover photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleCoverUpload}
          className="mt-1 block w-full text-sm text-muted-foreground file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-foreground"
        />
      </label>
      {coverImageUrl && (
        <div className="space-y-2">
          <Image
            src={coverImageUrl}
            alt=""
            width={320}
            height={180}
            className="h-auto w-64 rounded border border-border object-cover"
          />
          <label className="block text-sm text-muted-foreground">
            Cover alternative text *
            <input
              required
              value={coverImageAlt}
              maxLength={240}
              onChange={(event) => setCoverImageAlt(event.target.value)}
              placeholder="Describe what the cover image shows"
              className={inputClass}
            />
          </label>
        </div>
      )}

      <label className="block text-sm text-muted-foreground">
        Gallery photos (shown on the project page)
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleGalleryUpload}
          className="mt-1 block w-full text-sm text-muted-foreground file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-foreground"
        />
      </label>
      {galleryImages.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {galleryImages.map((url, index) => (
            <div key={url} className="w-52 space-y-2">
              <div className="relative">
                <Image
                  src={url}
                  alt=""
                  width={160}
                  height={90}
                  className="h-20 w-32 rounded border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(index)}
                  aria-label="Remove gallery image"
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs text-on-accent"
                >
                  ×
                </button>
              </div>
              <input
                required
                value={galleryImageAlts[index] ?? ""}
                maxLength={240}
                onChange={(event) =>
                  setGalleryImageAlts((prev) =>
                    galleryImages.map((_, i) =>
                      i === index ? event.target.value : (prev[i] ?? "")
                    )
                  )
                }
                aria-label={`Alternative text for gallery image ${index + 1}`}
                placeholder="Describe this image"
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}
      {uploading && <p className="text-xs text-muted-foreground">Uploading…</p>}

      <fieldset className="text-sm text-muted-foreground">
        <legend>Headline results (optional, up to 3)</legend>
        <p className="mt-1 text-xs text-muted-foreground">
          The strip near the top of the project page. Leave empty and the strip
          does not render — not every project has numbers.
        </p>
        <OutcomesInput value={outcomes} onChange={setOutcomes} />
      </fieldset>

      <fieldset className="text-sm text-muted-foreground">
        <legend>Problem-solving timeline</legend>
        <p className="mt-1 text-xs text-muted-foreground">
          Ordered steps shown on the project page. Top to bottom.
        </p>
        <MilestonesInput value={milestones} onChange={setMilestones} />
      </fieldset>

      <label className="block text-sm text-muted-foreground">
        Architecture diagram (optional)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
          onChange={handleArchitectureUpload}
          className="mt-1 block w-full text-sm text-muted-foreground file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-foreground"
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Placed on its own, not in the carousel. Export it wide — it renders
          full sheet width.
        </span>
      </label>
      {architectureImageUrl && (
        <div className="space-y-2">
          <div className="relative w-64">
            <Image
              src={architectureImageUrl}
              alt=""
              width={320}
              height={180}
              className="h-auto w-full rounded border border-border object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setArchitectureImageUrl("");
                setArchitectureImageAlt("");
              }}
              aria-label="Remove architecture diagram"
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs text-on-accent"
            >
              ×
            </button>
          </div>
          <label className="block text-sm text-muted-foreground">
            Architecture alternative text *
            <input
              required
              value={architectureImageAlt}
              maxLength={240}
              onChange={(event) => setArchitectureImageAlt(event.target.value)}
              placeholder="Describe the system shown in the diagram"
              className={inputClass}
            />
          </label>
        </div>
      )}

      <label className="block text-sm text-muted-foreground">
        Limitations (optional)
        <textarea
          rows={4}
          value={limitations}
          onChange={(e) => setLimitations(e.target.value)}
          placeholder={
            "One per line.\nWhat this does not do, and where it would break."
          }
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          One caveat per line, up to 8. Blank lines are ignored.
        </span>
      </label>

      <fieldset className="text-sm text-muted-foreground">
        <legend>Case-study page sections</legend>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Reorder the middle of this project page or add project-specific text
          and images. The title area, headline results, and next-project card
          stay consistent across the portfolio.
        </p>
        <ProjectBlocksInput
          value={contentBlocks}
          onChange={setContentBlocks}
          onUpload={handleContentImageUpload}
        />
      </fieldset>

      <label className="block text-sm text-muted-foreground">
        GitHub URL (optional)
        <input
          type="url"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          placeholder="https://github.com/you/repo"
          className={inputClass}
        />
      </label>

      <label className="flex items-start gap-3 rounded border border-border bg-card p-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) => setIsPublic(event.target.checked)}
          className="mt-0.5"
        />
        <span>
          <span className="block font-medium text-foreground">
            Public portfolio
          </span>
          Turn this off to archive the project without deleting its record or
          assets.
        </span>
      </label>

      <label className="block text-sm text-muted-foreground">
        Live URL (optional)
        <input
          type="url"
          value={liveUrl ?? ""}
          onChange={(e) => setLiveUrl(e.target.value)}
          placeholder="https://example.com"
          className={inputClass}
        />
      </label>

      <label className="block text-sm text-muted-foreground">
        Featured rank (optional)
        <input
          type="number"
          min={1}
          max={99}
          value={featuredRank}
          onChange={(e) => setFeaturedRank(e.target.value)}
          placeholder="1 = first on the homepage; blank = not featured"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          The homepage shows the four lowest ranks. Leave blank to keep a
          project off it.
        </span>
      </label>

      <label className="block text-sm text-muted-foreground">
        Year (optional)
        <input
          type="number"
          min={1970}
          max={2100}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="2025"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          When the work happened. Shown on the homepage card. Leave blank to
          hide it.
        </span>
      </label>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create project"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
          className="rounded-full border border-border px-5 py-2 text-sm text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
