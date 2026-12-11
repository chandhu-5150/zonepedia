import type { Metadata } from "next";
import PlayerTable, { type PlayerRow } from "@/components/PlayerTable";
import { awardsOf, getWiki } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Players" };

export default async function Players() {
  const w = await getWiki();
  const rows: PlayerRow[] = w.players.map((p) => ({
    id: p.id, ign: p.ign, real_name: p.real_name,
    team: p.team_id ? w.teamById.get(p.team_id) ?? null : null,
    awards: awardsOf(w, p.ign).length,
  }));
  return (
    <section className="band"><div className="wrap">
      <h1>Players</h1>
      <p className="mute">{rows.length} players from the lineups registered for BMPS 2026.</p>
      <PlayerTable rows={rows} />
      <p className="src">Awards are matched by player name across the events covered.</p>
    </div></section>
  );
}
