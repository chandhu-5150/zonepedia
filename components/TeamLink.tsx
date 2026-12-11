import Link from "next/link";
import Emblem from "./Emblem";
import type { Team } from "@/lib/types";

/** Emblem plus team name (or tag when short). Shows a dash for a missing team. */
export default function TeamLink({ team, short = false }: { team: Team | null | undefined; short?: boolean }) {
  if (!team) return <span className="mute">—</span>;
  return (
    <Link className="tm" href={`/teams/${team.id}`} title={team.name}>
      <Emblem team={team} />
      {short ? <b className="tg">{team.tag}</b> : <span>{team.name}</span>}
    </Link>
  );
}
