import type { Metadata } from "next";
import PlayerLink from "@/components/PlayerLink";
import TeamLink from "@/components/TeamLink";
import { findPlayer, getWiki } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "Transfers" };

export default async function Transfers() {
  const w = await getWiki();
  return (
    <section className="band"><div className="wrap">
      <h1>Transfers</h1>
      <p className="mute">Reported roster moves, newest first.</p>
      <div className="panel scroll" style={{ padding: "4px 14px" }}>
        <table>
          <thead><tr><th>When</th><th>Player</th><th>From</th><th>To</th><th>Details</th></tr></thead>
          <tbody>{w.transfers.map((x) => (
            <tr key={x.player + x.happened}>
              <td>{x.happened}</td>
              <td><b><PlayerLink name={x.player} player={findPlayer(w, x.player)} /></b></td>
              <td><TeamLink team={x.from_team ? w.teamById.get(x.from_team) : null} /></td>
              <td>{x.to_team ? <TeamLink team={w.teamById.get(x.to_team)} /> : x.to_label ?? <span className="mute">—</span>}</td>
              <td className="wrap-cell">{x.details}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="src">Sources: <a href="https://www.talkesport.com/news/manya-and-spower-officially-join-godlike-esports-bgmi-roster/">TalkEsport: Manya and Spower join GodLike</a>; <a href="https://www.talkesport.com/news/bmps-2026-all-64-invited-teams-revealed-full-list/">TalkEsport: BMPS 2026 invited teams</a>; <a href="https://widgets.sportskeeda.com/bgmi/news">Sportskeeda BGMI news</a>; <a href="https://www.talkesport.com/mobile-gaming/bgmi/top-10-bgmi-teams-krafton-india-esports-rankings-after-bmic-2026/">TalkEsport: KIE rankings after BMIC 2026</a></p>
    </div></section>
  );
}
