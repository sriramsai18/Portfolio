import type { Metadata } from "next";
import ProjectList from "@/components/ProjectList";
import { PROJECTS } from "@/content/site";
import { getWork } from "@/lib/work";

export const metadata: Metadata = { title: "Projects", description: "AI tools, data pipelines, dashboards and websites by Sriram Sai." };

export default async function ProjectsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Projects</h1>
      <ProjectList projects={[...(await getWork()), ...PROJECTS]} />
    </div>
  );
}
