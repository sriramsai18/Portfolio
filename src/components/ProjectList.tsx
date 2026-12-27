"use client";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/content/site";
import Tags from "./Tags";

type Row = Project & { slug?: string };

export default function ProjectList({ projects }: { projects: Row[] }) {
  const filters = ["All", ...new Set(projects.map((p) => p.category))];
  const [filter, setFilter] = useState("All");
  const shown = projects.filter((p) => filter === "All" || p.category === filter);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
            className="min-h-11 rounded border-[1.5px] border-rule px-4 font-medium hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
            {f}
          </button>
        ))}
        <p aria-live="polite" className="ml-2 text-muted">{shown.length} {shown.length === 1 ? "project" : "projects"}</p>
      </div>

      <ul className="sheet mt-6 px-5 sm:px-8">
        {shown.map((p) => (
          <li key={p.title} className="grid gap-x-8 gap-y-3 border-t border-rule py-7 first:border-t-0 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <h2 className="text-2xl font-bold">
                {p.slug ? <Link href={`/work/${p.slug}`} className="hover:text-blue">{p.title}</Link> : p.title}
              </h2>
              <p className="mb-3 mt-1 max-w-[65ch]">{p.summary}</p>
              <Tags items={p.tags} />
            </div>
            <div className="flex flex-col gap-2 lg:items-end">
              <span className="text-sm text-muted">{p.date}</span>
              <div className="flex flex-wrap gap-2">
                {p.slug && <Link href={`/work/${p.slug}`} className="btn btn-main" aria-label={`Read case study: ${p.title}`}>Read case study</Link>}
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn" aria-label={`${l.label}: ${p.title}`}>{l.label}</a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
