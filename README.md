# ZonePedia: BGMI Esports Wiki

A Liquipedia-style fan wiki for Indian BGMI esports: tournament pages (BGIS, BMPS, BMSD, BMIC), teams, players, transfers and KIE rankings from 2021 to 2026.

Built with **Next.js 15** (App Router, TypeScript) and **Supabase** (Postgres database plus login for editors).

## What's inside

| Page | Address |
|---|---|
| Home: 2026 season route, rankings, most titles, transfers | `/` |
| Tournaments, plus every champion since 2021 | `/tournaments` |
| One tournament: standings, match winners, awards, sources | `/tournaments/bgis-2026` |
| Teams and one team's titles, roster and results | `/teams`, `/teams/soul` |
| Players and one player | `/players`, `/players/legit` |
| Transfers | `/transfers` |
| KIE rankings | `/rankings` |
| Editor (add results without touching code) | `/admin` |

The site runs in two modes:

- **Without Supabase** it uses the bundled data in `lib/seed-data.ts`. Good for trying it out.
- **With Supabase** it reads from your database, and editors can add results at `/admin`. Pages refresh their data every 60 seconds.

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no `.env.local` file it runs on the bundled data.

## 2. Connect the database (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project, open **SQL Editor**, paste the contents of `supabase/schema.sql` and run it. This creates the tables and the security rules (anyone can read; only editors can write).
3. In a new SQL Editor tab, paste `supabase/seed.sql` and run it. This loads all current data.
4. Open **Project Settings → API**. Copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your project URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your anon public key
   ```
5. Restart `npm run dev`. The site now reads from Supabase.

### Make yourself an editor

1. In Supabase open **Authentication → Users → Add user**, and create a user with your email and a password.
2. In the SQL Editor run (with your email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
3. Go to `/admin` on the site and sign in. You can add or update standings rows, tournaments, teams, players, awards, transfers and KIE points.

The anon key is safe to put in the site because the database rules only let users listed in `admins` change data.

## 3. Put it online (Vercel)

1. Push this folder to a GitHub repository. `.env.local` is ignored by Git, so your keys stay private.
2. At [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Click **Deploy**. To use your own domain (for example zonepedia.in), add it under **Settings → Domains**.

## Adding a new event (example: BGIS 2027)

In `/admin`:

1. **Tournament** tab: page id `bgis-2027`, season `2027`, short name `BGIS`, name, dates, venue, prize pool, about and result summary.
2. **Standings row** tab: one row per team (rank, team, WWCD, place points, finish points; the total is added for you).
3. **Award** tab: MVP and other awards.
4. Any new team goes in through the **Team** tab first.

Add the event to the champions list with SQL (there is no form for it yet):

```sql
insert into public.history (year, event, organiser, venue, champion_id, runner_up_id, tournament_id)
values (2027, 'BGIS 2027', 'KRAFTON India', 'Venue, City', 'soul', 'godlike', 'bgis-2027');
```

## Team logos

Teams show original shield emblems (colour, tag and pattern), because official logos belong to the teams. If a team gives you permission, put its logo's image address in the team's **Official logo URL** field in `/admin`; the site then shows the logo in place of the emblem.

## Data notes

- Results come from public reports (mainly TalkEsport's wiki pages, with Outlook Respawn, Sportskeeda and others). Each tournament page lists its sources.
- A dash means a figure wasn't published in those sources.
- Rosters are the lineups registered for BMPS 2026 (May 2026).
- Not affiliated with KRAFTON. Battlegrounds Mobile India is a trademark of KRAFTON.

## Project structure

```
app/                 pages (one folder per address) and globals.css
components/          Emblem, TeamLink, Infobox, Nav, Search, PlayerTable…
lib/data.ts          loads all tables (Supabase or seed) and shared helpers
lib/seed-data.ts     bundled data, same shape as the database
supabase/schema.sql  tables and security rules
supabase/seed.sql    current data for the database
```
