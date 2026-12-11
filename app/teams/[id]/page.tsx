import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Dash from "@/components/Dash";
import Emblem from "@/components/Emblem";
import Infobox from "@/components/Infobox";
import PlayerLink from "@/components/PlayerLink";
import { findPlayer, getWiki, teamResults, teamRunnerUps, teamTitles } from "@/lib/data";
import { REGION, inr, ord } from "@/lib/format";
import type { History } from "@/lib/types";

export const revalidate = 60;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = (await getWiki()).teamById.get(id);
  if (!t) return { title: "Not found" };
  const d = `${t.name} BGMI esports results, roster, titles and transfers.`;
  return { title: t.name, description: d, alternates: { canonical: `/teams/${t.id}` }, openGraph: { title: `${t.name} | ZonePedia`, description: d, url: `/teams/${t.id}` }, twitter: { card: "summary_large_image", title: `${t.name} | ZonePedia`, description: d } };
}

const EventLink = ({ h }: { h: History }) => (h.tournament_id ? <Link href={`/tournaments/${h.tournament_id}`}>{h.event}</Link> : <>{h.event}</>);

export default async function TeamPage({ params }: Props) {
  const { id } = await params;
  const w = await getWiki();
  const t = w.teamById.get(id);
  if (!t) notFound();
  const res = teamResults(w, id);
  const best = res.length ? Math.min(...res.map((r) => r.row.rank)) : null;
  const won = res.reduce((a, r) => a + (r.row.prize ?? 0), 0);
  const k = w.kieRank.get(id);
  const finals = [
    ...teamTitles(w, id).map((h) => ({ h, won: true })),
    ...teamRunnerUps(w, id).map((h) => ({ h, won: false })),
  ].sort((a, b) => b.h.year - a.h.year);
  const roster = w.players.filter((p) => p.team_id === id);
  const awards = w.tournaments.flatMap((T) => (w.awards.get(T.id) ?? []).filter((a) => a.team_id === id).map((a) => ({ T, a })));
  const transfers = w.transfers.filter((x) => x.from_team === id || x.to_team === id);

  return (
    <section className="band"><div className="wrap">
      <p className="crumb"><Link href="/teams">Teams</Link> / {t.name}</p>
      <div className="pg">
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}><Emblem team={t} big />{t.name}</h1>
          <p>{t.name} is a BGMI team from {REGION[t.region] ?? t.region}. {t.note}</p>

          {finals.length > 0 && (
            <div className="sec"><h2>Titles and finals</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Year</th><th>Event</th><th>Result</th></tr></thead>
                <tbody>{finals.map(({ h, won }) => (
                  <tr key={h.event + won}><td>{h.year}</td><td><EventLink h={h} /></td><td>{won ? <span className="win">Champion</span> : "Runner-up"}</td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          <div className="sec"><h2>Roster</h2>
            {roster.length ? (
              <>
                <div className="panel scroll"><table>
                  <thead><tr><th>Player</th><th>Name</th><th>Role</th></tr></thead>
                  <tbody>{roster.map((p) => (
                    <tr key={p.id}><td><b><Link href={`/players/${p.id}`}>{p.ign}</Link></b></td><td><Dash v={p.real_name} /></td><td><Dash v={p.role} /></td></tr>
                  ))}</tbody>
                </table></div>
                <p className="mute" style={{ fontSize: 14 }}>Lineup registered for BMPS 2026 (May 2026).</p>
              </>
            ) : <p className="mute">Roster not listed in our sources yet.</p>}
          </div>

          <div className="sec"><h2>Grand Finals results</h2>
            <div className="panel scroll"><table>
              <thead><tr><th>Tournament</th><th>Place</th><th className="n">WWCD</th><th className="n">Total</th><th className="n">Prize</th></tr></thead>
              <tbody>
                {res.length ? res.map(({ T, row }) => (
                  <tr key={T.id}>
                    <td><Link href={`/tournaments/${T.id}`}>{T.name}</Link></td>
                    <td>{row.rank === 1 ? <span className="win">1st</span> : ord(row.rank)}</td>
                    <td className="n"><Dash v={row.wwcd} /></td><td className="n"><Dash v={row.total} /></td><td className="n">{inr(row.prize)}</td>
                  </tr>
                )) : <tr><td colSpan={5} className="mute">No appearance in the events covered so far.</td></tr>}
              </tbody>
            </table></div>
          </div>

          {awards.length > 0 && (
            <div className="sec"><h2>Individual awards</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Event</th><th>Award</th><th>Winner</th></tr></thead>
                <tbody>{awards.map(({ T, a }) => (
                  <tr key={T.id + a.award + a.winner}><td>{T.name}</td><td>{a.award}</td><td><PlayerLink name={a.winner} player={findPlayer(w, a.winner)} /></td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {transfers.length > 0 && (
            <div className="sec"><h2>Transfers</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>When</th><th>Player</th><th>Move</th></tr></thead>
                <tbody>{transfers.map((x) => (
                  <tr key={x.player + x.happened}><td>{x.happened}</td><td><PlayerLink name={x.player} player={findPlayer(w, x.player)} /></td><td>{x.to_team === id ? "Joined" : "Left"}</td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}
        </div>

        <Infobox title={t.name} rows={[
          ["Tag", t.tag],
          ["Region", REGION[t.region] ?? t.region],
          ["KIE ranking", k ? `#${k.rank}, ${k.points.toLocaleString("en-IN")} pts` : null],
          ["Titles", String(teamTitles(w, id).length)],
          ["Best Grand Finals finish", best ? ord(best) : "—"],
          ["Prize money (covered events)", won ? inr(won) : "—"],
        ]} />
      </div>
    </div></section>
  );
}
