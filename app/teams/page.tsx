import type { Metadata } from "next";
import Link from "next/link";
import Emblem from "@/components/Emblem";
import TeamLink from "@/components/TeamLink";
import { getWiki, teamResults, teamTitles, type Wiki } from "@/lib/data";
import { REGION, ord } from "@/lib/format";
import type { Team } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = { title: "Teams" };

function Card({ w, t }: { w: Wiki; t: Team }) {
  const res = teamResults(w, t.id);
  const best = res.length ? Math.min(...res.map((r) => r.row.rank)) : null;
  const k = w.kieRank.get(t.id);
  const titles = teamTitles(w, t.id);
  const roster = w.players.filter((p) => p.team_id === t.id);
  return (
    <Link className="panel card" href={`/teams/${t.id}`}>
      <div className="top">
        <Emblem team={t} big />
        <div><h3 style={{ margin: 0 }}>{t.name}</h3><span className="mute">{REGION[t.region] ?? t.region}{k ? `, KIE #${k.rank}` : ""}</span></div>
      </div>
      <div>{roster.length ? roster.map((p) => p.ign).join(", ") : <span className="mute">Roster not listed yet</span>}</div>
      <div className="mute" style={{ fontSize: 14 }}>
        {titles.length ? <span className="win">{titles.length} title{titles.length > 1 ? "s" : ""}: {titles.map((h) => h.event).join(", ")}</span>
          : best ? `Best finish: ${ord(best)}` : null}
      </div>
    </Link>
  );
}

export default async function Teams() {
  const w = await getWiki();
  const latest = w.tournaments[0]?.year;
  const active = new Set<string>([
    ...w.tournaments.filter((T) => T.year === latest).flatMap((T) => (w.standings.get(T.id) ?? []).map((s) => s.team_id)),
    ...w.kie.map((k) => k.team_id),
  ]);
  const rank = (t: Team) => w.kieRank.get(t.id)?.rank ?? 99;
  const current = w.teams.filter((t) => t.region === "IN" && active.has(t.id))
    .sort((a, b) => rank(a) - rank(b) || teamTitles(w, b.id).length - teamTitles(w, a.id).length || a.name.localeCompare(b.name));
  const past = w.teams.filter((t) => t.region === "IN" && !active.has(t.id)).sort((a, b) => a.name.localeCompare(b.name));
  const intl = w.teams.filter((t) => t.region !== "IN");

  return (
    <section className="band"><div className="wrap">
      <h1>Teams</h1>
      <p className="mute">Indian teams active in the {latest} KRAFTON circuit, ordered by KIE ranking.</p>
      <div className="grid">{current.map((t) => <Card key={t.id} w={w} t={t} />)}</div>
      <div className="sec">
        <h2>Past Grand Finalists</h2>
        <p className="mute">Indian teams from earlier seasons.</p>
        <div className="panel chips">{past.map((t) => <TeamLink key={t.id} team={t} />)}</div>
      </div>
      <div className="sec">
        <h2>International teams</h2>
        <p className="mute">South Korean and Japanese teams from BMIC.</p>
        <div className="panel chips">{intl.map((t) => <span key={t.id} style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><TeamLink team={t} /><span className="flag">{t.region}</span></span>)}</div>
      </div>
      <p className="src">Team emblems are original designs for this wiki, not official team logos.</p>
    </div></section>
  );
}
