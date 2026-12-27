import { readdir } from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import type { Link } from "@/content/site";

/** What every file in src/content/work exports as `meta`. */
export type WorkMeta = {
  order: number;
  title: string;
  category: string;
  summary: string;
  facts: { value: string; label: string }[];
  tags: string[];
  date: string;
  links: Link[];
  still: string;
  stillAlt: string;
};
export type Work = WorkMeta & { slug: string };

const FOLDER = path.join(process.cwd(), "src/content/work");

export async function getSlugs() {
  return (await readdir(FOLDER)).filter((f) => f.endsWith(".mdx")).map((f) => f.slice(0, -4));
}

export async function getStudy(slug: string): Promise<{ Body: ComponentType; meta: WorkMeta }> {
  const file = await import(`@/content/work/${slug}.mdx`);
  return { Body: file.default, meta: file.meta };
}

export async function getWork(): Promise<Work[]> {
  const all = await Promise.all((await getSlugs()).map(async (slug) => ({ slug, ...(await getStudy(slug)).meta })));
  return all.sort((a, b) => a.order - b.order);
}
