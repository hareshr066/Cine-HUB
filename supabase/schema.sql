-- Cine Hub v2 — Complete Supabase Postgres Schema & Row Level Security (RLS)
create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null,
  display_name text not null,
  bio text default '',
  avatar_color text default '#F5B942',
  city text not null default 'Chennai', -- City-level only, never store precise GPS
  locale text not null default 'en' check (locale in ('en', 'ta', 'tanglish')),
  safe_mode boolean not null default false,
  trust_score numeric not null default 0.45 check (trust_score between 0.1 and 1.0),
  is_flagged_suspicious boolean not null default false,
  role text not null default 'fan' check (role in ('fan', 'moderator')),
  xp integer not null default 0,
  level integer not null default 1,
  level_title text not null default 'Ticket Collector',
  streak_days integer not null default 0,
  longest_streak integer not null default 0,
  streak_freezes integer not null default 0,
  last_active_ist_date date,
  favorite_four_movie_ids text[] not null default '{}',
  badges text[] not null default '{}',
  referral_code text unique not null,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.taste_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  favorite_actors text[] not null default '{}',
  favorite_directors text[] not null default '{}',
  favorite_genres text[] not null default '{}',
  favorite_eras text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.movies (
  id text primary key,
  tmdb_id integer,
  slug text unique not null,
  title text not null,
  tamil_title text not null,
  tanglish_keywords text[] not null default '{}',
  tagline text default '',
  year integer not null,
  decade text not null,
  director_id text not null,
  music_director_id text not null,
  hero_id text not null,
  genres text[] not null default '{}',
  mood_tags text[] not null default '{}',
  runtime_minutes integer not null,
  certification text not null default 'UA',
  release_date timestamptz not null,
  category text not null,
  is_pongal_release boolean not null default false,
  is_live_fdfs boolean not null default false,
  poster_theme jsonb not null,
  synopsis text not null,
  where_to_watch jsonb not null default '{}'
);

create table if not exists public.people (
  id text primary key,
  name text not null,
  tamil_name text not null,
  role text not null check (role in ('actor', 'director', 'music_director')),
  avatar_color text default '#F5B942',
  bio text default ''
);

create table if not exists public.movie_credits (
  movie_id text not null references public.movies(id) on delete cascade,
  person_id text not null references public.people(id) on delete cascade,
  role text not null,
  character_name text,
  primary key (movie_id, person_id, role)
);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  movie_id text not null references public.movies(id) on delete cascade,
  watched_date date not null,
  rating numeric(2,1) check (rating between 0.5 and 5.0),
  liked boolean not null default false,
  rewatch boolean not null default false,
  medium text not null check (medium in ('theatre', 'ott', 'home')),
  theatre_or_platform text,
  companions text[] not null default '{}',
  tags text[] not null default '{}',
  review_text text,
  contains_spoilers boolean not null default false,
  auto_retagged_spoiler boolean not null default false,
  moderation_result jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.review_likes (
  diary_entry_id uuid not null references public.diary_entries(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (diary_entry_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  diary_entry_id uuid not null references public.diary_entries(id) on delete cascade,
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  text text not null,
  moderation_result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist_items (
  user_id uuid not null references public.users(id) on delete cascade,
  movie_id text not null references public.movies(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text default '',
  ranked boolean not null default false,
  is_editorial boolean not null default false,
  collaborator_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.list_items (
  list_id uuid not null references public.lists(id) on delete cascade,
  movie_id text not null references public.movies(id) on delete cascade,
  note text,
  rank integer not null default 1,
  primary key (list_id, movie_id)
);

create table if not exists public.follows (
  follower_id uuid not null references public.users(id) on delete cascade,
  target_type text not null check (target_type in ('user', 'person', 'club')),
  target_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, target_type, target_id)
);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  movie_id text,
  target_id text,
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_puzzles (
  id text primary key,
  day_index integer unique not null,
  target_movie_id text not null references public.movies(id),
  emoji_clue text not null,
  tanglish_hint text not null,
  tamil_hint text not null,
  plot_lines text[] not null
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  tamil_prompt text,
  options text[] not null,
  correct_index integer not null,
  category text not null,
  difficulty text not null,
  era_tag text not null,
  explanation text not null
);

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  game text not null,
  ist_date date not null,
  won boolean not null,
  score integer not null,
  xp_earned integer not null,
  attempts integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  challenger_id uuid not null references public.users(id) on delete cascade,
  opponent_id uuid references public.users(id),
  question_ids uuid[] not null,
  challenger_score integer default 0,
  opponent_score integer default 0,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  delta integer not null,
  source text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quests (
  id text primary key,
  title text not null,
  tamil_title text not null,
  cadence text not null,
  target_count integer not null,
  xp_reward integer not null,
  action_type text not null
);

create table if not exists public.user_quests (
  quest_id text not null references public.quests(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  period_key text not null,
  progress integer not null default 0,
  completed boolean not null default false,
  claimed boolean not null default false,
  primary key (quest_id, user_id, period_key)
);

create table if not exists public.fan_clubs (
  id text primary key,
  name text not null,
  tamil_name text not null,
  tagline text not null,
  city text not null,
  peace_mode boolean not null default true,
  member_count integer not null default 1,
  invite_count integer not null default 0,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.club_members (
  club_id text not null references public.fan_clubs(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

create table if not exists public.watched_status (
  user_id uuid not null references public.users(id) on delete cascade,
  movie_id text not null references public.movies(id) on delete cascade,
  watched boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create table if not exists public.live_posts (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  phase text not null,
  moment_tag text not null default 'general',
  author_spoiler_tag text not null,
  effective_spoiler_tag text not null,
  auto_retagged_spoiler boolean not null default false,
  text text not null,
  star_rating numeric(2,1),
  moderation_result jsonb not null,
  reactions jsonb not null default '{"mass":0,"goosebumps":0,"emotional":0,"boring":0,"mokkai":0}',
  created_at timestamptz not null default now()
);

create table if not exists public.live_reactions (
  post_id uuid not null references public.live_posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  emoji text not null,
  primary key (post_id, user_id, emoji)
);

create table if not exists public.interval_votes (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  choice text not null,
  created_at timestamptz not null default now(),
  unique (movie_id, user_id)
);

create table if not exists public.theatre_checkins (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  theatre_name text not null,
  city text not null,
  show_label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  inviter_user_id uuid not null references public.users(id) on delete cascade,
  club_id text references public.fan_clubs(id),
  code text unique not null,
  clicks integer not null default 0,
  conversions integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  predicted_verdict text not null,
  collection_band text not null,
  points_awarded integer,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (movie_id, user_id)
);

create table if not exists public.forecast_snapshots (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null references public.movies(id) on delete cascade,
  verdict text not null,
  confidence integer not null,
  score integer not null,
  captured_at timestamptz not null default now()
);

create table if not exists public.reports_appeals (
  id uuid primary key default gen_random_uuid(),
  target_type text not null,
  target_id text not null,
  movie_id text not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  kind text not null check (kind in ('report', 'appeal')),
  reason text not null,
  status text not null default 'pending',
  reviewer_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.wrapped_snapshots (
  user_id uuid not null references public.users(id) on delete cascade,
  year integer not null,
  summary jsonb not null,
  generated_at timestamptz not null default now(),
  primary key (user_id, year)
);

-- Enable Row Level Security (RLS) on all user data tables
alter table public.users enable row level security;
alter table public.taste_profiles enable row level security;
alter table public.diary_entries enable row level security;
alter table public.review_likes enable row level security;
alter table public.comments enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.lists enable row level security;
alter table public.list_items enable row level security;
alter table public.follows enable row level security;
alter table public.game_sessions enable row level security;
alter table public.xp_events enable row level security;
alter table public.user_quests enable row level security;
alter table public.club_members enable row level security;
alter table public.watched_status enable row level security;
alter table public.live_posts enable row level security;
alter table public.live_reactions enable row level security;
alter table public.interval_votes enable row level security;
alter table public.theatre_checkins enable row level security;
alter table public.invites enable row level security;
alter table public.predictions enable row level security;
alter table public.reports_appeals enable row level security;
alter table public.notifications enable row level security;
alter table public.wrapped_snapshots enable row level security;

-- Core RLS Policies
create policy "Read public user profiles" on public.users for select using (true);
create policy "Update own user profile" on public.users for update using (auth.uid() = id);
create policy "Manage own taste profile" on public.taste_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Read public diary entries" on public.diary_entries for select using (true);
create policy "Manage own diary entries" on public.diary_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own watchlist" on public.watchlist_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Read lists" on public.lists for select using (true);
create policy "Manage own lists" on public.lists for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);
create policy "Manage own follows" on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);
create policy "Manage own game sessions" on public.game_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own quests" on public.user_quests for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own watched status" on public.watched_status for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Read non-blocked live posts" on public.live_posts for select using ((moderation_result->>'action') <> 'block' or auth.uid() = user_id);
create policy "Manage own live posts" on public.live_posts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own interval votes" on public.interval_votes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own checkins" on public.theatre_checkins for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own predictions" on public.predictions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Manage own wrapped snapshots" on public.wrapped_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
