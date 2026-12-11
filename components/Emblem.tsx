import type { Team } from "@/lib/types";

const DECO = [
  <path key="0" d="M9 31.5L20 35.5L31 31.5V34L20 38L9 34Z" fill="#fff" opacity=".35" />,
  <path key="1" d="M5 9.6L20 4.5L35 9.6V12.5L20 7.4L5 12.5Z" fill="#fff" opacity=".35" />,
  <g key="2"><circle cx="15" cy="10.5" r="1.6" fill="#fff" opacity=".6" /><circle cx="25" cy="10.5" r="1.6" fill="#fff" opacity=".6" /></g>,
  <path key="3" d="M11 33H29" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />,
];

/** Original shield emblem for a team. If the team has an approved logo_url, that image is shown instead. */
export default function Emblem({ team, big = false }: { team: Team; big?: boolean }) {
  if (team.logo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={big ? "em big" : "em"} src={team.logo_url} alt="" />;
  }
  const txt = big ? team.tag : team.tag.slice(0, 1);
  const size = big ? ({ 1: 18, 2: 15, 3: 13, 4: 11 } as Record<number, number>)[txt.length] ?? 9 : 20;
  return (
    <svg className={big ? "em big" : "em"} viewBox="0 0 40 44" aria-hidden="true">
      <path d="M20 1L38 7V22C38 33 30 40 20 43C10 40 2 33 2 22V7Z" fill={team.color} />
      <path d="M20 1L38 7V22C38 33 30 40 20 43Z" fill="#000" opacity=".16" />
      {DECO[team.variant % 4]}
      <path d="M20 4.5L35 9.6V22C35 31 28.5 37 20 39.8C11.5 37 5 31 5 22V9.6Z" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.1" />
      <text x="20" y={big ? 27 : 29} textAnchor="middle" fontFamily="var(--display)" fontWeight="700" fontSize={size} fill="#fff">{txt}</text>
    </svg>
  );
}
