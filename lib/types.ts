export type Team = { id: string; name: string; tag: string; region: string; note: string; color: string; variant: number; logo_url: string | null };
export type Player = { id: string; ign: string; real_name: string; role: string; team_id: string | null };
export type Tournament = {
  id: string; year: number; short: string; name: string; full_name: string; dates: string; grand_finals: string;
  venue: string; prize: number | null; intl: boolean; about: string; outcome: string; sort: number;
};
export type Standing = {
  tournament_id: string; rank: number; team_id: string; wwcd: number | null; place_pts: number | null;
  finish_pts: number | null; total: number | null; prize: number | null;
};
export type MatchWinner = { tournament_id: string; match_no: number; map: string; team_id: string; points: number | null };
export type Award = { tournament_id: string; sort: number; award: string; winner: string; team_id: string | null; prize: number | null };
export type Source = { tournament_id: string; title: string; url: string };
export type History = {
  year: number; event: string; organiser: string; venue: string; champion_id: string;
  runner_up_id: string | null; tournament_id: string | null;
};
export type Transfer = {
  sort: number; happened: string; player: string; from_team: string | null; to_team: string | null;
  to_label: string | null; details: string;
};
export type Kie = { team_id: string; points: number; as_of: string };

export type Tables = {
  teams: Team[]; players: Player[]; tournaments: Tournament[]; standings: Standing[]; match_winners: MatchWinner[];
  awards: Award[]; sources: Source[]; history: History[]; transfers: Transfer[]; kie_rankings: Kie[];
};

export type SearchItem = { href: string; label: string; kind: string };
