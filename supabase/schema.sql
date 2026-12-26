-- MUNYAR JACKAROO database schema
-- Apply this file in Supabase SQL Editor. Keep service_role key on Render only.
create extension if not exists pgcrypto;

create table if not exists public.game_rooms (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('duel','team')),
  rules text not null check (rules in ('classic','complex')),
  status text not null default 'waiting' check (status in ('waiting','active','finished','closed')),
  seats jsonb not null default '[]'::jsonb,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists game_rooms_status_created_idx on public.game_rooms(status, created_at desc);

create table if not exists public.game_events (
  id bigint generated always as identity primary key,
  room_code text not null references public.game_rooms(code) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists game_events_room_created_idx on public.game_events(room_code, created_at desc);

create table if not exists public.game_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','super_admin')),
  created_at timestamptz not null default now()
);

alter table public.game_rooms enable row level security;
alter table public.game_events enable row level security;
alter table public.game_admins enable row level security;

-- No direct client access. All mutations and admin reads go through the authenticated server.
drop policy if exists "deny all client access to game_rooms" on public.game_rooms;
drop policy if exists "deny all client access to game_events" on public.game_events;
drop policy if exists "deny all client access to game_admins" on public.game_admins;
create policy "deny all client access to game_rooms" on public.game_rooms for all using (false) with check (false);
create policy "deny all client access to game_events" on public.game_events for all using (false) with check (false);
create policy "deny all client access to game_admins" on public.game_admins for all using (false) with check (false);

grant all on public.game_rooms to service_role;
grant all on public.game_events to service_role;
grant all on public.game_admins to service_role;
