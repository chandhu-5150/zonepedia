import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Dash from "@/components/Dash";
import Infobox from "@/components/Infobox";
import PlayerLink from "@/components/PlayerLink";
import TeamLink from "@/components/TeamLink";
import { champion, findPlayer, getWiki, runnerUp } from "@/lib/data";
import { REGION, inr } from "@/lib/format";

export const revalidate = 60;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const T = (await getWiki()).tourById.get(id);
  return T ? { title: T.name, description: T.outcome, alternates: { canonical: `/tournaments/${T.id}` }, openGraph: { title: `${T.name} results | ZonePedia`, description: T.outcome, url: `/tournaments/${T.id}` }, twitter: { card: "summary_large_image", title: `${T.name} results | ZonePedia`, description: T.outcome } } : { title: "Not found" };
}

export default async function TournamentPage({ params }: Props) {
  const { id } = await params;
  const w = await getWiki();
  const T = w.tourById.get(id);
  if (!T) notFound();
  const st = w.standings.get(T.id) ?? [];
  const cw = st.some((r) => r.wwcd != null), cp = st.some((r) => r.place_pts != null), cf = st.some((r) => r.finish_pts != null);
  const matches = w.matches.get(T.id) ?? [];
  const awards = w.awards.get(T.id) ?? [];
  const sources = w.sources.get(T.id) ?? [];
  const sameYear = w.tournaments.filter((x) => x.year === T.year && x.id !== T.id);
  const team = (tid: string | null) => (tid ? w.teamById.get(tid) : null);

  return (
    <section className="band"><div className="wrap">
      <p className="crumb"><Link href="/tournaments">Tournaments</Link> / {T.year} / {T.name}</p>
      <div className="pg">
        <div>
          <h1>{T.name}</h1>
          <p>{T.about}</p>
          <p>{T.outcome}</p>

          <div className="sec">
            <h2>Grand Finals standings</h2>
            <div className="panel scroll"><table>
              <thead><tr>
                <th>#</th><th>Team</th>{T.intl && <th>Region</th>}
                {cw && <th className="n">WWCD</th>}{cp && <th className="n">Place pts</th>}{cf && <th className="n">Finish pts</th>}
                <th className="n">Total</th><th className="n">Prize</th>
              </tr></thead>
              <tbody>
                {st.map((r) => (
                  <tr key={r.rank}>
                    <td>{r.rank === 1 ? <span className="win">1</span> : r.rank}</td>
                    <td><TeamLink team={team(r.team_id)} /></td>
                    {T.intl && <td><span className="flag" title={REGION[team(r.team_id)?.region ?? ""]}>{team(r.team_id)?.region}</span></td>}
                    {cw && <td className="n"><Dash v={r.wwcd} /></td>}
                    {cp && <td className="n"><Dash v={r.place_pts} /></td>}
                    {cf && <td className="n"><Dash v={r.finish_pts} /></td>}
                    <td className="n"><b><Dash v={r.total} /></b></td>
                    <td className="n">{inr(r.prize)}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
            <p className="mute" style={{ fontSize: 14 }}>Placement points plus one point per finish. A dash means the figure wasn’t published in our sources.</p>
          </div>

          {matches.length > 0 && (
            <div className="sec">
              <h2>Known match winners</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Match</th><th>Map</th><th>Winner</th><th className="n">Points</th></tr></thead>
                <tbody>{matches.map((m) => (
                  <tr key={m.match_no}><td>{m.match_no}</td><td>{m.map}</td><td><TeamLink team={team(m.team_id)} /></td><td className="n"><Dash v={m.points} /></td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {awards.length > 0 && (
            <div className="sec">
              <h2>Awards</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Award</th><th>Winner</th><th>Team</th><th className="n">Prize</th></tr></thead>
                <tbody>{awards.map((a) => (
                  <tr key={a.award + a.winner}>
                    <td>{a.award}</td>
                    <td><b><PlayerLink name={a.winner} player={findPlayer(w, a.winner)} /></b></td>
                    <td><TeamLink team={team(a.team_id)} /></td>
                    <td className="n">{inr(a.prize)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {sameYear.length > 0 && (
            <div className="sec">
              <h2>Other {T.year} events</h2>
              <div className="panel" style={{ padding: "12px 14px", display: "flex", flexWrap: "wrap", gap: "10px 20px" }}>
                {sameYear.map((x) => <Link key={x.id} href={`/tournaments/${x.id}`}>{x.name}</Link>)}
              </div>
            </div>
          )}

          {sources.length > 0 && (
            <p className="src">Sources: {sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.title}</a></span>)}</p>
          )}
        </div>

        <Infobox title={T.name} rows={[
          ["Series", T.full_name],
          ["Organiser", "KRAFTON India"],
          ["Season", T.year],
          ["Grand Finals", T.grand_finals],
          ["Venue", T.venue],
          ["Prize pool", inr(T.prize)],
          ["Champion", <TeamLink key="c" team={team(champion(w, T.id))} />],
          ["Runner-up", <TeamLink key="r" team={team(runnerUp(w, T.id))} />],
          ["MVP", awards[0] ? <PlayerLink key="m" name={awards[0].winner} player={findPlayer(w, awards[0].winner)} /> : null],
        ]} />
      </div>
    </div></section>
  );
}
