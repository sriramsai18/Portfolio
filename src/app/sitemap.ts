import type { MetadataRoute } from "next";
import { PROFILE } from "@/content/site";
import { getSlugs } from "@/lib/work";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/projects", "/documents", ...(await getSlugs()).map((s) => `/work/${s}`)];
  return pages.map((p) => ({ url: PROFILE.site + p }));
}
