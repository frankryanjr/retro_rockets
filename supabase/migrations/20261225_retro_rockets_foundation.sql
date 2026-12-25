-- Retro Rockets leaderboard foundation. The game API, not browsers, writes to these tables.
-- A skin is purely visual: there is intentionally no skin field in any ranking.
create table public.rr_players (
  id uuid primary key default gen_random_uuid(),
  callsign text not null unique check (callsign ~ '^[A-Z0-9][A-Z0-9_-]{2,17}$' and callsign <> 'GUEST'),
  device_token_hash text not null unique check (device_token_hash ~ '^[a-f0-9]{64}$'),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.rr_best_scores (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.rr_players(id) on delete cascade,
  mission text not null check (mission in ('career','tower','sea','moon','mars','station','asteroid')),
  difficulty text not null check (difficulty in ('cadet','pilot')),
  craft text not null check (craft in ('booster','ship')),
  score integer not null check (score > 0 and score <= 30000),
  replay jsonb not null check (jsonb_typeof(replay) = 'object'),
  updated_at timestamptz not null default now(),
  unique (player_id,mission,difficulty)
);
create index rr_rank_idx on public.rr_best_scores (mission,difficulty,score desc,updated_at,player_id);
create index rr_overall_idx on public.rr_best_scores (mission,score desc,updated_at,player_id);
create table public.rr_rate_limits (
  scope text not null,
  bucket timestamptz not null,
  hits integer not null check (hits > 0),
  primary key (scope,bucket)
);
create index rr_rate_bucket_idx on public.rr_rate_limits (bucket);
alter table public.rr_players enable row level security;
alter table public.rr_best_scores enable row level security;
alter table public.rr_rate_limits enable row level security;
revoke all on public.rr_players, public.rr_best_scores, public.rr_rate_limits from public, anon, authenticated;
grant select,insert,update,delete on public.rr_players, public.rr_best_scores, public.rr_rate_limits to service_role;
-- Profiles and replays are read through a narrowly scoped public API; token hashes never leave the server.
create function public.rr_take_rate(p_scope text,p_limit integer)
returns boolean language sql volatile security invoker set search_path = '' as $$
  with attempt as (
    insert into public.rr_rate_limits(scope,bucket,hits)
    values(p_scope,date_trunc('hour',now()),1)
    on conflict(scope,bucket) do update set hits=public.rr_rate_limits.hits+1
      where public.rr_rate_limits.hits < p_limit
    returning 1
  ) select exists(select 1 from attempt);
$$;
revoke all on function public.rr_take_rate(text,integer) from public,anon,authenticated;
grant execute on function public.rr_take_rate(text,integer) to service_role;
create function public.rr_store_best(p_player uuid,p_mission text,p_difficulty text,p_craft text,p_score integer,p_replay jsonb)
returns integer language plpgsql volatile security invoker set search_path = '' as $$
declare best integer;
begin
  insert into public.rr_best_scores(player_id,mission,difficulty,craft,score,replay)
  values(p_player,p_mission,p_difficulty,p_craft,p_score,p_replay)
  on conflict(player_id,mission,difficulty) do update
     set craft=excluded.craft,score=excluded.score,replay=excluded.replay,updated_at=now()
     where excluded.score>public.rr_best_scores.score;
  select s.score into best from public.rr_best_scores s
    where s.player_id=p_player and s.mission=p_mission and s.difficulty=p_difficulty;
  return best;
end;
$$;
revoke all on function public.rr_store_best(uuid,text,text,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.rr_store_best(uuid,text,text,text,integer,jsonb) to service_role;
create function public.rr_rankings(p_filter text)
returns table (id uuid,callsign text,mission text,difficulty text,craft text,score integer)
language sql stable security invoker set search_path = '' as $$
  with per_player as (
    select distinct on (s.mission,s.player_id)
      s.id,p.callsign,s.mission,s.difficulty,s.craft,s.score,s.updated_at
    from public.rr_best_scores s join public.rr_players p on p.id=s.player_id
    where (p_filter='overall' or s.difficulty=p_filter)
    order by s.mission,s.player_id,s.score desc,s.updated_at asc,s.id asc
  ), numbered as (
    select *,row_number() over(partition by mission order by score desc,updated_at asc,callsign asc) n
    from per_player
  )
  select id,callsign,mission,difficulty,craft,score from numbered where n<=10
  order by mission,n;
$$;
revoke all on function public.rr_rankings(text) from public,anon,authenticated;
grant execute on function public.rr_rankings(text) to service_role;
