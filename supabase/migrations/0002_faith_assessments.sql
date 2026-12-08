-- Évaluations « Mon degré de foi » (77 branches d'al-Bayhaqī).

create table if not exists public.faith_assessments (
  user_id    uuid not null references auth.users (id) on delete cascade,
  id         text not null,
  date       date not null,
  ratings    jsonb not null default '{}'::jsonb,
  completed  boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.faith_assessments enable row level security;

create policy "faith_assessments: own rows" on public.faith_assessments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
