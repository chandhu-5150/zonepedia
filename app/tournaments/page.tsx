import type { Metadata } from "next";
import Link from "next/link";
import TeamLink from "@/components/TeamLink";
import { champion, getWiki, runnerUp } from "@/lib/data";
import { inr } from "@/lib/format";

export const revalidate = 60;
export const metadata: Metadata = { title: "Tournaments" };

export default async function Tournaments() {
  const w = await getWiki();
  const years = [...new Set(w.history.map((h) => h.year))];
  return (
    <section className="band"><div className="wrap">
      <h1>Tournaments</h1>
      <p className="mute">Official KRAFTON India BGMI events with full Grand Finals pages, newest first.</p>
      <div className="panel scroll" style={{ padding: "4px 14px" }}>
        <table>
          <thead><tr><th>Event</th><th>Tournament</th><th>Grand Finals</th><th>Venue</th><th className="n">Prize pool</th><th>Champion</th><th>Runner-up</th></tr></thead>
          <tbody>
            {w.tournaments.map((T) => (
              <tr key={T.id}>
                <td><span className="tier">{T.short}</span></td>
                <td><Link href={`/tournaments/${T.id}`}>{T.name}</Link></td>
                <td>{T.grand_finals}</td><td>{T.venue}</td><td className="n">{inr(T.prize)}</td>
                <td><TeamLink team={w.teamById.get(champion(w, T.id) ?? "")} /></td>
                <td><TeamLink team={w.teamById.get(runnerUp(w, T.id) ?? "")} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sec" id="history">
        <h2>Every champion since 2021</h2>
        <p className="mute">Includes the BGMI Masters Series (BGMS), run by NODWIN Gaming. Events without a link don’t have a full page yet.</p>
        {years.map((y) => (
          <div key={y}>
            <h3 style={{ marginTop: 22 }}>{y}</h3>
            <div className="panel scroll" style={{ padding: "4px 14px" }}>
              <table>
                <thead><tr><th>Event</th><th>Organiser</th><th>Venue</th><th>Champion</th><th>Runner-up</th></tr></thead>
                <tbody>
                  {w.history.filter((h) => h.year === y).map((h) => (
                    <tr key={h.event}>
                      <td>{h.tournament_id ? <Link href={`/tournaments/${h.tournament_id}`}>{h.event}</Link> : h.event}</td>
                      <td>{h.organiser}</td><td>{h.venue}</td>
                      <td><TeamLink team={w.teamById.get(h.champion_id)} /></td>
                      <td><TeamLink team={h.runner_up_id ? w.teamById.get(h.runner_up_id) : null} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        <p className="src">Sources: <a href="https://www.talkesport.com/wiki/lists/bgmi-tournament-winners/">TalkEsport: BGMI tournament winners</a>; <a href="https://thebridge.in/esports/skylightz-gaming-wins-bgis-qualifies-pmgc-28399">The Bridge: Skylightz win the first BGIS</a></p>
      </div>
    </div></section>
  );
}
