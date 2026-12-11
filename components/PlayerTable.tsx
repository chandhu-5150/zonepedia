"use client";
import Link from "next/link";
import { useState } from "react";
import TeamLink from "./TeamLink";
import type { Team } from "@/lib/types";

export type PlayerRow = { id: string; ign: string; real_name: string; team: Team | null; awards: number };

export default function PlayerTable({ rows }: { rows: PlayerRow[] }) {
  const [q, setQ] = useState("");
  const v = q.trim().toLowerCase();
  const shown = v ? rows.filter((r) => `${r.ign} ${r.real_name} ${r.team?.name ?? ""}`.toLowerCase().includes(v)) : rows;
  return (
    <>
      <p style={{ maxWidth: 360 }}>
        <input className="ctl" type="search" placeholder="Filter by player or team" aria-label="Filter players" value={q} onChange={(e) => setQ(e.target.value)} />
      </p>
      <div className="panel scroll" style={{ padding: "4px 14px" }}>
        <table>
          <thead><tr><th>Player</th><th>Name</th><th>Team</th><th className="n">Awards</th></tr></thead>
          <tbody>
            {shown.length ? shown.map((r) => (
              <tr key={r.id}>
                <td><b><Link href={`/players/${r.id}`}>{r.ign}</Link></b></td>
                <td>{r.real_name || <span className="mute">—</span>}</td>
                <td><TeamLink team={r.team} /></td>
                <td className="n">{r.awards || ""}</td>
              </tr>
            )) : <tr><td colSpan={4} className="mute">No players match that search.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
