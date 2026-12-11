"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SearchItem } from "@/lib/types";

export default function Search({ index }: { index: SearchItem[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const v = q.trim().toLowerCase();
  const hits = v ? index.filter((x) => x.label.toLowerCase().includes(v)).slice(0, 8) : [];

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const done = () => { setQ(""); setOpen(false); };
  return (
    <div className="srch" ref={box}>
      <input
        type="search" placeholder="Search teams, players, events" autoComplete="off" aria-label="Search the wiki"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && hits[0]) { router.push(hits[0].href); done(); }
          if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && v && (
        <div className="res">
          {hits.length ? hits.map((h) => (
            <Link key={h.href} href={h.href} onClick={done}><span>{h.label}</span><span className="mute">{h.kind}</span></Link>
          )) : <p className="mute">No results</p>}
        </div>
      )}
    </div>
  );
}
