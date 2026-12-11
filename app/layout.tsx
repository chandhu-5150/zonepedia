import type { Metadata } from "next";
import Link from "next/link";
import { Hind, Rajdhani } from "next/font/google";
import Nav from "@/components/Nav";
import Search from "@/components/Search";
import { getWiki } from "@/lib/data";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { SearchItem } from "@/lib/types";
import "./globals.css";

const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-rajdhani" });
const hind = Hind({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-hind" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ZonePedia: BGMI Esports Wiki", template: "%s | ZonePedia" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: "/", title: "ZonePedia: BGMI Esports Wiki", description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", title: "ZonePedia: BGMI Esports Wiki", description: SITE_DESCRIPTION },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const w = await getWiki();
  const index: SearchItem[] = [
    ...w.tournaments.map((t) => ({ href: `/tournaments/${t.id}`, label: `${t.name} (${t.short})`, kind: "Tournament" })),
    ...w.teams.map((t) => ({ href: `/teams/${t.id}`, label: `${t.name} (${t.tag})`, kind: "Team" })),
    ...w.players.map((p) => ({ href: `/players/${p.id}`, label: p.real_name ? `${p.ign} (${p.real_name})` : p.ign, kind: "Player" })),
  ];
  return (
    <html lang="en" className={`${rajdhani.variable} ${hind.variable}`}>
      <body>
        <header className="site">
          <div className="hd">
            <Link className="logo" href="/"><b>Zone</b>Pedia</Link>
            <Nav />
            <Search index={index} />
          </div>
          <div className="note">Fan project, not affiliated with KRAFTON. Data from public reports.</div>
        </header>
        <main>{children}</main>
        <footer className="site band">
          <div className="wrap">
            <p><b style={{ color: "#f3eee2" }}>ZonePedia</b>, a fan wiki for the KRAFTON India BGMI esports circuit.</p>
            <p>Battlegrounds Mobile India is a trademark of KRAFTON. Team emblems are original designs for this wiki, not official team logos. Rosters reflect the lineups registered for BMPS 2026 (May 2026) and may have changed since.</p>
            <p><Link href="/admin">Editor login</Link></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
