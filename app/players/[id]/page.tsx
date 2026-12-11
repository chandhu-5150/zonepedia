import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Infobox from "@/components/Infobox";
import TeamLink from "@/components/TeamLink";
import { awardsOf, getWiki, teamResults } from "@/lib/data";
import { inr, ord } from "@/lib/format";

export const revalidate = 60;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = (await getWiki()).playerById.get(id);
  if (!p) return { title: "Not found" };
  const d = `${p.ign}${p.real_name ? ` (${p.real_name})` : ""}, BGMI esports player: team, awards and results.`;
  return { title: p.ign, description: d, alternates: { canonical: `/players/${p.id}` }, openGraph: { title: `${p.ign} | ZonePedia`, description: d, url: `/players/${p.id}` }, twitter: { card: "summary_large_image", title: `${p.ign} | ZonePedia`, description: d } };
}

export default async function PlayerPage({ params }: Props) {
  const { id } = await params;
  const w = await getWiki();
  const p = w.playerById.get(id);
  if (!p) notFound();
  const team = p.team_id ? w.teamById.get(p.team_id) ?? null : null;
  const awards = awardsOf(w, p.ign);
  const transfers = w.transfers.filter((x) => x.player.toLowerCase() === p.ign.toLowerCase());
  const res = team ? teamResults(w, team.id) : [];

  return (
    <section className="band"><div className="wrap">
      <p className="crumb"><Link href="/players">Players</Link> / {p.ign}</p>
      <div className="pg">
        <div>
          <h1>{p.ign}</h1>
          <p>
            {p.real_name ? <><b>{p.real_name}</b>, known as {p.ign}, is</> : <>{p.ign} is</>} an Indian BGMI player
            {p.role === "IGL" ? " and in-game leader" : ""}{team ? <> on <TeamLink team={team} /></> : ""}.
          </p>

          {awards.length > 0 && (
            <div className="sec"><h2>Awards</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Event</th><th>Award</th><th>Team then</th><th className="n">Prize</th></tr></thead>
                <tbody>{awards.map(({ T, a }) => (
                  <tr key={T.id + a.award}>
                    <td><Link href={`/tournaments/${T.id}`}>{T.name}</Link></td><td>{a.award}</td>
                    <td><TeamLink team={a.team_id ? w.teamById.get(a.team_id) : null} /></td><td className="n">{inr(a.prize)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {team && (
            <div className="sec"><h2>{team.name} results</h2>
              <div className="panel scroll"><table>
                <thead><tr><th>Tournament</th><th>Team place</th></tr></thead>
                <tbody>{res.length ? res.map(({ T, row }) => (
                  <tr key={T.id}><td><Link href={`/tournaments/${T.id}`}>{T.name}</Link></td><td>{ord(row.rank)}</td></tr>
                )) : <tr><td colSpan={2} className="mute">No appearance in the events covered so far.</td></tr>}</tbody>
              </table></div>
              <p className="mute" style={{ fontSize: 14 }}>Team results, not this player’s own history. Per-player stats aren’t published in our sources yet.</p>
            </div>
          )}

          {transfers.length > 0 && (
            <div className="sec"><h2>Transfers</h2>
              <div className="panel" style={{ padding: "12px 14px" }}>
                {transfers.map((x) => <p key={x.happened + x.details} style={{ margin: "0 0 6px" }}><b>{x.happened}:</b> {x.details}</p>)}
              </div>
            </div>
          )}
        </div>
        <Infobox title={p.ign} rows={[
          ["Name", p.real_name],
          ["Team", team ? <TeamLink key="t" team={team} /> : null],
          ["Role", p.role],
          ["Awards", String(awards.length)],
        ]} />
      </div>
    </div></section>
  );
}
