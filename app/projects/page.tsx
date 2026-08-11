import type { Metadata } from "next";
import { Suspense } from "react";
import { getProjects } from "@/lib/db";
import ProjectsBrowser from "@/components/ProjectsBrowser";
import Reveal from "@/components/motion/Reveal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "All projects — websites, machine learning, AI, and app development.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  const types = [...new Set(projects.map((p) => p.type))].sort();
  const techs = [...new Set(projects.flatMap((p) => p.tech_stack))].sort();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16">
      <Reveal>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Projects
        </h1>
        <p className="mt-2 text-muted-foreground">
          Everything I&apos;ve built and shipped.
        </p>
      </Reveal>

      <Suspense>
        <ProjectsBrowser projects={projects} types={types} techs={techs} />
      </Suspense>
    </main>
  );
}
