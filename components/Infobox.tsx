import type { ReactNode } from "react";

/** Liquipedia-style side box. Rows with empty values are skipped. */
export default function Infobox({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  return (
    <aside className="panel info">
      <h3>{title}</h3>
      <dl>
        {rows
          .filter(([, v]) => v !== null && v !== undefined && v !== "")
          .map(([k, v]) => [<dt key={`${k}-t`}>{k}</dt>, <dd key={`${k}-d`}>{v}</dd>])}
      </dl>
    </aside>
  );
}
