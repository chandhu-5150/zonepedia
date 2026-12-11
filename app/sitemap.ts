import type { MetadataRoute } from "next";
import { getWiki } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

/** Lists every public page so Google can find them: /sitemap.xml */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const w = await getWiki();
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly") =>
    ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });
  return [
    page("", 1, "daily"),
    page("/tournaments", 0.9, "daily"),
    page("/teams", 0.8, "weekly"),
    page("/players", 0.7, "weekly"),
    page("/transfers", 0.7, "daily"),
    page("/rankings", 0.8, "weekly"),
    ...w.tournaments.map((t) => page(`/tournaments/${t.id}`, 0.9, "weekly")),
    ...w.teams.map((t) => page(`/teams/${t.id}`, 0.6, "weekly")),
    ...w.players.map((p) => page(`/players/${p.id}`, 0.5, "monthly")),
  ];
}
