-- Schéma de l'application « Foi & pratique ».
-- Chaque table est privée à son utilisateur grâce aux politiques RLS.

create table if not exists public.settings (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  phase      smallint not null default 1 check (phase between 1 and 4),
  started_at date not null default current_date,
  updated_at timestamptz not null default now()
);

create table if not exists public.day_logs (
  user_id    uuid not null references auth.users (id) on delete cascade,
  date       date not null,
  entries    jsonb not null default '{}'::jsonb,
  note       text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

create table if not exists public.weekly_reviews (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  stable     text not null default '',
  fragile    text not null default '',
  repair     text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.settings       enable row level security;
alter table public.day_logs       enable row level security;
alter table public.weekly_reviews enable row level security;

-- Un utilisateur ne voit et ne modifie que ses propres lignes.
create policy "settings: own rows" on public.settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "day_logs: own rows" on public.day_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "weekly_reviews: own rows" on public.weekly_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
