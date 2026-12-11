/** The public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel once you have your own domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://zonepedia.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "ZonePedia";
export const SITE_DESCRIPTION = "Fan wiki for Indian BGMI esports: BGIS, BMPS, BMSD and BMIC results, teams, players, transfers and KIE rankings.";
