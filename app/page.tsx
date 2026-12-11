import Link from "next/link";
import Emblem from "@/components/Emblem";
import PlayerLink from "@/components/PlayerLink";
import TeamLink from "@/components/TeamLink";
import { champion, findPlayer, getWiki } from "@/lib/data";
import { inr } from "@/lib/format";

export const revalidate = 60;

export default async function Home() {
  const w = await getWiki();
  const year = w.tournaments[0]?.year ?? new Date().getFullYear();
  const season = w.tournaments.filter((t) => t.year === year);
  const top = w.kie.slice(0, 5);
  const max = top[0]?.points ?? 1;
  const counts = new Map<string, number>();
  for (const h of w.history) counts.set(h.champion_id, (counts.get(h.champion_id) ?? 0) + 1);
  const most = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const soul = w.teamById.get("soul");

  return (
    <>
      <section className="band hero"><div className="wrap">
        <h1>The {year} BGMI esports season</h1>
        <p className="lead">KRAFTON India ran four official events in {year}. Team SouL won two of them and now carry India at the PUBG Mobile Global Championship.</p>
        <div className="route">
          {season.map((T) => {
            const c = w.teamById.get(champion(w, T.id) ?? "");
            return (
              <Link className="stn" href={`/tournaments/${T.id}`} key={T.id}>
                <span className="dot">{T.short}</span>
                <span className="box">
                  <span className="ev">{T.name}</span>
                  <span className="meta">{T.venue.split(", ").pop()}, {T.grand_finals}</span>
                  <span className="meta">{inr(T.prize)} prize pool</span>
                  {c && <span className="champ"><Emblem team={c} /><span>{c.name}</span></span>}
                </span>
              </Link>
            );
          })}
          {soul && (
            <div className="stn next">
              <span className="dot">PMGC</span>
              <span className="box">
                <span className="ev">PUBG Mobile Global Championship {year}</span>
                <span className="meta">India’s representative</span>
                <span className="champ"><Emblem team={soul} /><span>Team SouL, in the Grand Finals</span></span>
              </span>
            </div>
          )}
        </div>
      </div></section>

      <section className="band"><div className="wrap cols3">
        <div className="panel">
          <h3>KIE team rankings</h3>
          <div className="bars">
            {top.map((k, i) => (
              <div className="r" key={k.team_id}>
                <span>{i + 1}. <TeamLink team={w.teamById.get(k.team_id)} /></span>
                <div className="b" style={{ width: `${(k.points / max) * 100}%` }} />
                <span className="n">{k.points.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <p style={{ margin: "10px 0 0" }}><Link href="/rankings">Full top 10</Link></p>
        </div>
        <div className="panel">
          <h3>Most titles since 2021</h3>
          {most.map(([id, n]) => (
            <div className="li" key={id}><span className="grow"><TeamLink team={w.teamById.get(id)} /></span><b>{n}</b></div>
          ))}
          <p style={{ margin: "10px 0 0" }}><Link href="/tournaments#history">Every champion by year</Link></p>
        </div>
        <div className="panel">
          <h3>Recent transfers</h3>
          {w.transfers.slice(0, 5).map((x, i) => (
            <div className="li" key={i}>
              <span className="mute" style={{ whiteSpace: "nowrap" }}>{x.happened}</span>
              <span className="grow"><PlayerLink name={x.player} player={findPlayer(w, x.player)} /></span>
              {x.from_team ? <TeamLink team={w.teamById.get(x.from_team)} short /> : <span className="mute">—</span>}
              <span aria-label="to">→</span>
              {x.to_team ? <TeamLink team={w.teamById.get(x.to_team)} short /> : <span className="mute">{x.to_label ?? "—"}</span>}
            </div>
          ))}
          <p style={{ margin: "10px 0 0" }}><Link href="/transfers">All transfers</Link></p>
        </div>
      </div></section>
    </>
  );
}
