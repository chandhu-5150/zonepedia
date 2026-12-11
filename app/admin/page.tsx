"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { browserClient } from "@/lib/supabase-browser";
import { slug } from "@/lib/format";

type Kind = "text" | "number" | "textarea" | "team" | "tournament" | "checkbox" | "date" | "color" | "region";
type Field = { name: string; label: string; kind: Kind; required?: boolean; nullable?: boolean; hint?: string; full?: boolean };
type Form = { key: string; label: string; table: string; conflict?: string; fields: Field[]; prepare?: (row: Record<string, unknown>) => Record<string, unknown> };

const FORMS: Form[] = [
  {
    key: "result", label: "Standings row", table: "standings", conflict: "tournament_id,rank",
    fields: [
      { name: "tournament_id", label: "Tournament", kind: "tournament", required: true },
      { name: "rank", label: "Rank", kind: "number", required: true },
      { name: "team_id", label: "Team", kind: "team", required: true },
      { name: "wwcd", label: "WWCD", kind: "number", nullable: true },
      { name: "place_pts", label: "Place points", kind: "number", nullable: true },
      { name: "finish_pts", label: "Finish points", kind: "number", nullable: true },
      { name: "total", label: "Total", kind: "number", nullable: true, hint: "Left empty, it adds place and finish points." },
      { name: "prize", label: "Prize (₹)", kind: "number", nullable: true },
    ],
    prepare: (r) => ({ ...r, total: r.total ?? (r.place_pts != null && r.finish_pts != null ? Number(r.place_pts) + Number(r.finish_pts) : null) }),
  },
  {
    key: "tournament", label: "Tournament", table: "tournaments", conflict: "id",
    fields: [
      { name: "id", label: "Page id", kind: "text", required: true, hint: "Lowercase with hyphens, e.g. bgis-2027." },
      { name: "year", label: "Season", kind: "number", required: true },
      { name: "short", label: "Short name", kind: "text", required: true, hint: "BGIS, BMPS, BMSD or BMIC" },
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "full_name", label: "Series", kind: "text" },
      { name: "dates", label: "Dates", kind: "text" },
      { name: "grand_finals", label: "Grand Finals dates", kind: "text" },
      { name: "venue", label: "Venue", kind: "text" },
      { name: "prize", label: "Prize pool (₹)", kind: "number", nullable: true },
      { name: "sort", label: "Order in season", kind: "number", hint: "Higher shows first." },
      { name: "intl", label: "International event", kind: "checkbox" },
      { name: "about", label: "About", kind: "textarea", full: true },
      { name: "outcome", label: "Result summary", kind: "textarea", full: true },
    ],
  },
  {
    key: "team", label: "Team", table: "teams", conflict: "id",
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "id", label: "Page id", kind: "text", hint: "Left empty, it's made from the name." },
      { name: "tag", label: "Tag", kind: "text", required: true, hint: "Up to 4 characters" },
      { name: "region", label: "Region", kind: "region", required: true },
      { name: "color", label: "Emblem colour", kind: "color" },
      { name: "variant", label: "Emblem pattern (0 to 3)", kind: "number" },
      { name: "logo_url", label: "Official logo URL", kind: "text", nullable: true, hint: "Only with the team's permission." },
      { name: "note", label: "Note", kind: "textarea", full: true },
    ],
    prepare: (r) => ({ ...r, id: r.id || slug(String(r.name)), color: r.color || "#56606b", variant: r.variant ?? 0 }),
  },
  {
    key: "player", label: "Player", table: "players", conflict: "id",
    fields: [
      { name: "ign", label: "In-game name", kind: "text", required: true },
      { name: "id", label: "Page id", kind: "text", hint: "Left empty, it's made from the name." },
      { name: "real_name", label: "Real name", kind: "text" },
      { name: "role", label: "Role", kind: "text", hint: "e.g. IGL" },
      { name: "team_id", label: "Team", kind: "team", nullable: true },
    ],
    prepare: (r) => ({ ...r, id: r.id || slug(String(r.ign)) }),
  },
  {
    key: "award", label: "Award", table: "awards",
    fields: [
      { name: "tournament_id", label: "Tournament", kind: "tournament", required: true },
      { name: "award", label: "Award", kind: "text", required: true, hint: "e.g. Tournament MVP" },
      { name: "winner", label: "Winner", kind: "text", required: true },
      { name: "team_id", label: "Team", kind: "team", nullable: true },
      { name: "prize", label: "Prize (₹)", kind: "number", nullable: true },
      { name: "sort", label: "Order", kind: "number", hint: "0 shows first; put the MVP at 0." },
    ],
  },
  {
    key: "transfer", label: "Transfer", table: "transfers",
    fields: [
      { name: "happened", label: "When", kind: "text", required: true, hint: "e.g. Jan 2027" },
      { name: "player", label: "Player", kind: "text", required: true },
      { name: "from_team", label: "From", kind: "team", nullable: true },
      { name: "to_team", label: "To", kind: "team", nullable: true },
      { name: "to_label", label: "To (team not in the wiki)", kind: "text", nullable: true },
      { name: "details", label: "Details", kind: "textarea", full: true },
    ],
    prepare: (r) => ({ ...r, sort: Math.floor(Date.now() / 1000) }),
  },
  {
    key: "kie", label: "KIE points", table: "kie_rankings", conflict: "team_id",
    fields: [
      { name: "team_id", label: "Team", kind: "team", required: true },
      { name: "points", label: "Points", kind: "number", required: true },
      { name: "as_of", label: "As of", kind: "date", required: true },
    ],
  },
];

type Opt = { id: string; name: string };

export default function Admin() {
  const sb = browserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState(FORMS[0].key);
  const [teams, setTeams] = useState<Opt[]>([]);
  const [tours, setTours] = useState<Opt[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  const loadOptions = useCallback(async () => {
    if (!sb) return;
    const [t, u] = await Promise.all([
      sb.from("teams").select("id,name").order("name"),
      sb.from("tournaments").select("id,name").order("year", { ascending: false }),
    ]);
    setTeams((t.data ?? []) as Opt[]);
    setTours((u.data ?? []) as Opt[]);
  }, [sb]);
  useEffect(() => { if (session) loadOptions(); }, [session, loadOptions]);

  if (!sb) {
    return (
      <section className="band"><div className="wrap">
        <h1>Editor</h1>
        <p>The editor needs a Supabase database. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the site. The README explains the setup.</p>
      </div></section>
    );
  }

  async function login(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await sb!.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMsg({ ok: false, text: error.message });
  }

  if (!session) {
    return (
      <section className="band"><div className="wrap" style={{ maxWidth: 460 }}>
        <h1>Editor login</h1>
        <p className="mute">For ZonePedia editors. Accounts are created in Supabase and added to the admins table.</p>
        {msg && <p className={`msg ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}</p>}
        <form className="panel form" onSubmit={login} style={{ gridTemplateColumns: "1fr" }}>
          <label>Email<input className="ctl" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Password<input className="ctl" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div></section>
    );
  }

  const form = FORMS.find((f) => f.key === tab)!;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const fd = new FormData(el);
    let row: Record<string, unknown> = {};
    for (const f of form.fields) {
      const raw = fd.get(f.name);
      if (f.kind === "checkbox") { row[f.name] = raw === "on"; continue; }
      const s = typeof raw === "string" ? raw.trim() : "";
      if (f.kind === "number") row[f.name] = s === "" ? (f.nullable ? null : undefined) : Number(s);
      else row[f.name] = s === "" && f.nullable ? null : s;
    }
    row = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
    if (form.prepare) row = form.prepare(row);
    setBusy(true); setMsg(null);
    const q = sb!.from(form.table);
    const { error } = form.conflict ? await q.upsert(row, { onConflict: form.conflict }) : await q.insert(row);
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: error.code === "42501" ? "Your account isn’t in the admins table yet, so it can’t save." : error.message });
      return;
    }
    setMsg({ ok: true, text: `Saved to ${form.label.toLowerCase()}. The public pages update within a minute.` });
    if (form.key === "team" || form.key === "tournament") loadOptions();
    if (!form.conflict) el.reset();
  }

  const input = (f: Field) => {
    const common = { name: f.name, required: f.required, className: "ctl" };
    switch (f.kind) {
      case "textarea": return <textarea {...common} rows={3} />;
      case "number": return <input {...common} type="number" inputMode="numeric" step="any" />;
      case "date": return <input {...common} type="date" />;
      case "color": return <input {...common} type="color" defaultValue="#56606b" style={{ padding: 4 }} />;
      case "checkbox": return <input name={f.name} type="checkbox" style={{ width: 22, height: 22 }} />;
      case "region": return <select {...common} defaultValue="IN"><option value="IN">India</option><option value="KR">South Korea</option><option value="JP">Japan</option></select>;
      case "team":
      case "tournament": {
        const opts = f.kind === "team" ? teams : tours;
        return (
          <select {...common} defaultValue="">
            <option value="" disabled={f.required}>{f.required ? "Choose…" : "None"}</option>
            {opts.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        );
      }
      default: return <input {...common} type="text" />;
    }
  };

  return (
    <section className="band"><div className="wrap">
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <h1 style={{ margin: 0 }}>Editor</h1>
        <span className="mute">{session.user.email} <button className="btn ghost" style={{ marginLeft: 8 }} onClick={() => sb.auth.signOut()}>Sign out</button></span>
      </div>
      <p className="mute">Add or update wiki data. Rows with the same key (for example the same tournament and rank) are replaced.</p>
      <div className="tabs" role="group" aria-label="What to edit">
        {FORMS.map((f) => <button key={f.key} type="button" aria-pressed={tab === f.key} onClick={() => { setTab(f.key); setMsg(null); }}>{f.label}</button>)}
      </div>
      {msg && <p className={`msg ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}</p>}
      <form key={form.key} className="panel form" onSubmit={save}>
        {form.fields.map((f) => (
          <label key={f.name} className={f.full ? "full" : undefined}>
            {f.label}{f.required ? " *" : ""}
            {input(f)}
            {f.hint && <span className="mute" style={{ fontWeight: 400, fontSize: 13 }}>{f.hint}</span>}
          </label>
        ))}
        <div className="full"><button className="btn" disabled={busy}>{busy ? "Saving…" : `Save ${form.label.toLowerCase()}`}</button></div>
      </form>
    </div></section>
  );
}
