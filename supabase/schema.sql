-- ZonePedia database schema for Supabase (Postgres).
-- Run this once in the Supabase SQL Editor, then run seed.sql.
-- Everyone can read. Only users listed in public.admins can add, change or delete.

create table public.teams (
  id text primary key,                 -- url slug, e.g. 'soul'
  name text not null,
  tag text not null,                   -- short code shown on the emblem, e.g. 'SOUL'
  region text not null default 'IN',   -- IN, KR, JP
  note text not null default '',
  color text not null default '#56606b',
  variant int not null default 0,      -- emblem pattern 0-3
  logo_url text                        -- optional official logo, only with the team's permission
);

create table public.players (
  id text primary key,
  ign text not null,
  real_name text not null default '',
  role text not null default '',
  team_id text references public.teams(id) on delete set null
);

create table public.tournaments (
  id text primary key,                 -- e.g. 'bgis-2026'
  year int not null,
  short text not null,                 -- BGIS, BMPS, BMSD, BMIC
  name text not null,
  full_name text not null default '',
  dates text not null default '',
  grand_finals text not null default '',
  venue text not null default '',
  prize bigint,                        -- total prize pool in rupees
  intl boolean not null default false,
  about text not null default '',
  outcome text not null default '',
  sort int not null default 0          -- higher shows first
);

create table public.standings (
  tournament_id text not null references public.tournaments(id) on delete cascade,
  rank int not null,
  team_id text not null references public.teams(id),
  wwcd int,                            -- null = not published
  place_pts int,
  finish_pts int,
  total int,
  prize bigint,
  primary key (tournament_id, rank)
);

create table public.match_winners (
  tournament_id text not null references public.tournaments(id) on delete cascade,
  match_no int not null,
  map text not null,
  team_id text not null references public.teams(id),
  points int,
  primary key (tournament_id, match_no)
);

create table public.awards (
  id bigint generated always as identity primary key,
  tournament_id text not null references public.tournaments(id) on delete cascade,
  sort int not null default 0,
  award text not null,
  winner text not null,                -- player IGN or team name
  team_id text references public.teams(id),
  prize bigint
);

create table public.sources (
  id bigint generated always as identity primary key,
  tournament_id text not null references public.tournaments(id) on delete cascade,
  title text not null,
  url text not null
);

create table public.history (
  id bigint generated always as identity primary key,
  year int not null,
  event text not null,
  organiser text not null,
  venue text not null default '',
  champion_id text not null references public.teams(id),
  runner_up_id text references public.teams(id),
  tournament_id text references public.tournaments(id) on delete set null
);

create table public.transfers (
  id bigint generated always as identity primary key,
  sort int not null default 0,         -- higher shows first
  happened text not null,              -- e.g. 'Apr 2026'
  player text not null,
  from_team text references public.teams(id),
  to_team text references public.teams(id),
  to_label text,                       -- used when the new team is not in the wiki
  details text not null default ''
);

create table public.kie_rankings (
  team_id text primary key references public.teams(id),
  points int not null,
  as_of date not null default current_date
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Security: public read, admin-only write
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

do $$
declare t text;
begin
  foreach t in array array['teams','players','tournaments','standings','match_winners','awards','sources','history','transfers','kie_rankings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Anyone can read" on public.%I for select using (true)', t);
    execute format('create policy "Admins can write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.admins enable row level security;
create policy "Admins can see admins" on public.admins for select to authenticated using (public.is_admin());

-- Table privileges for the website's keys (row-level security above still limits writes to admins)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
