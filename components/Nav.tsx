"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS: [string, string][] = [
  ["/", "Home"], ["/tournaments", "Tournaments"], ["/teams", "Teams"], ["/players", "Players"], ["/transfers", "Transfers"], ["/rankings", "Rankings"],
];

export default function Nav() {
  const path = usePathname() || "/";
  return (
    <nav className="main" aria-label="Main">
      {LINKS.map(([href, label]) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return <Link key={href} href={href} className={on ? "on" : undefined} aria-current={on ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
