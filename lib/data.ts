import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { seed } from "./seed-data";
import type { Award, Kie, MatchWinner, Player, Source, Standing, Tables, Team, Tournament } from "./types";

const TABLES = ["teams", "players", "tournaments", "standings", "match_winners", "awards", "sources", "history", "transfers", "kie_rankings"] as const;

/** Reads every table from Supabase, or the bundled seed data when Supabase isn't configured. */
async function fetchTables(): Promise<Tables> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return seed;
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const rows = await Promise.all(
    TABLES.map(async (t) => {
      const { data, error } = await sb.from(t).select("*");
      if (error) throw new Error(`Could not load ${t}: ${error.message}`);
      return data ?? [];
    })
  );
  return Object.fromEntries(TABLES.map((t, i) => [t, rows[i]])) as unknown as Tables;
}

export type Wiki = ReturnType<typeof build>;

function group<T>(rows: T[], key: (r: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const r of rows) {
    const k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push(r);
  }
  return m;
}

function build(t: Tables) {
  const teams = [...t.teams];
  const teamById = new Map<string, Team>(teams.map((x) => [x.id, x]));
  const players = [...t.players].sort((a, b) => (a.team_id ?? "").localeCompare(b.team_id ?? "") || a.ign.localeCompare(b.ign));
  const playerById = new Map<string, Player>(players.map((p) => [p.id, p]));
  const tournaments = [...t.tournaments].sort((a, b) => b.year - a.year || b.sort - a.sort);
  const tourById = new Map<string, Tournament>(tournaments.map((x) => [x.id, x]));
  const standings = group<Standing>([...t.standings].sort((a, b) => a.rank - b.rank), (s) => s.tournament_id);
  const matches = group<MatchWinner>([...t.match_winners].sort((a, b) => a.match_no - b.match_no), (m) => m.tournament_id);
  const awards = group<Award>([...t.awards].sort((a, b) => a.sort - b.sort), (a) => a.tournament_id);
  const sources = group<Source>(t.sources, (s) => s.tournament_id);
  const history = [...t.history].sort((a, b) => b.year - a.year);
  const transfers = [...t.transfers].sort((a, b) => b.sort - a.sort);
  const kie = [...t.kie_rankings].sort((a, b) => b.points - a.points);
  const kieRank = new Map<string, { rank: number; points: number }>(kie.map((k: Kie, i) => [k.team_id, { rank: i + 1, points: k.points }]));
  return { teams, teamById, players, playerById, tournaments, tourById, standings, matches, awards, sources, history, transfers, kie, kieRank };
}

/** One load per request; pages that use it revalidate every 60 seconds. */
export const getWiki = cache(async () => build(await fetchTables()));

/* ---------- Derived helpers ---------- */
export const champion = (w: Wiki, tourId: string) => w.standings.get(tourId)?.[0]?.team_id ?? null;
export const runnerUp = (w: Wiki, tourId: string) => w.standings.get(tourId)?.[1]?.team_id ?? null;

export function teamResults(w: Wiki, teamId: string) {
  return w.tournaments.flatMap((T) => {
    const row = (w.standings.get(T.id) ?? []).find((s) => s.team_id === teamId);
    return row ? [{ T, row }] : [];
  });
}
export const teamTitles = (w: Wiki, teamId: string) => w.history.filter((h) => h.champion_id === teamId);
export const teamRunnerUps = (w: Wiki, teamId: string) => w.history.filter((h) => h.runner_up_id === teamId);

export function awardsOf(w: Wiki, ign: string) {
  const k = ign.toLowerCase();
  return w.tournaments.flatMap((T) => (w.awards.get(T.id) ?? []).filter((a) => a.winner.toLowerCase() === k).map((a) => ({ T, a })));
}
export const findPlayer = (w: Wiki, ign: string) => w.players.find((p) => p.ign.toLowerCase() === ign.toLowerCase()) ?? null;
