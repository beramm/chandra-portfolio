import type { Metadata } from "next";
import { Suspense } from "react";
import "../projects.css";
import { getProjects } from "@/lib/db";
import ProjectsBrowser from "@/components/ProjectsBrowser";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "All projects: websites, machine learning, AI, and app development.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  const types = [...new Set(projects.flatMap((p) => p.types))].sort();
  const techs = [...new Set(projects.flatMap((p) => p.tech_stack))].sort();

  return (
    <>
      <header className="px-head">
        <div className="px-head-row">
          <h1>Projects</h1>
          <span className="px-count">
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </span>
        </div>
        <p className="px-lead">Everything I&apos;ve built and shipped.</p>
      </header>

      <hr className="rule" />

      <Suspense>
        <ProjectsBrowser projects={projects} types={types} techs={techs} />
      </Suspense>

      <div className="paper-fade">
        <hr className="rule" />
      </div>
    </>
  );
}
