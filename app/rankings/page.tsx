import type { Metadata } from "next";
import TeamLink from "@/components/TeamLink";
import { getWiki } from "@/lib/data";

export const revalidate = 60;
export const metadata: Metadata = { title: "KIE rankings" };

const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function Rankings() {
  const w = await getWiki();
  const max = w.kie[0]?.points ?? 1;
  return (
    <section className="band"><div className="wrap">
      <h1>KIE team rankings</h1>
      <p className="mute">KRAFTON India Esports rankings{w.kie[0] ? ` as of ${fmtDate(w.kie[0].as_of)}` : ""}.</p>
      <div className="panel bars" style={{ padding: 14 }}>
        {w.kie.map((k, i) => (
          <div className="r" key={k.team_id}>
            <span>{i + 1}. <TeamLink team={w.teamById.get(k.team_id)} /></span>
            <div className="b" style={{ width: `${(k.points / max) * 100}%`, opacity: i ? 0.75 : 1 }} />
            <span className="n">{k.points.toLocaleString("en-IN")}</span>
          </div>
        ))}
      </div>
      <p className="src">Source: <a href="https://www.talkesport.com/mobile-gaming/bgmi/top-10-bgmi-teams-krafton-india-esports-rankings-after-bmic-2026/">TalkEsport</a>, from the official <a href="https://esports.battlegroundsmobileindia.com/rankings/allTeams">KRAFTON India rankings page</a>.</p>
    </div></section>
  );
}
