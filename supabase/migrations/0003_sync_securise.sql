-- Synchronisation fiable et sécurisée.
--
-- 1. Chaque écriture reçoit une heure serveur (synced_at) : les appareils ne
--    récupèrent que ce qui a changé depuis leur dernier passage.
-- 2. Une écriture plus ancienne que la ligne déjà présente est ignorée : un
--    appareil resté hors ligne n'écrase pas le travail fait ailleurs.
-- 3. Limites de taille et de format sur toutes les colonnes libres.
-- 4. Nouvelle table user_documents (progression des 99 noms, invocations personnelles).
-- 5. Politiques RLS réservées aux utilisateurs connectés ; aucun accès anonyme.
-- 6. Fonction delete_my_account : chacun peut supprimer son propre compte.
--
-- À exécuter une fois dans Supabase → SQL Editor, après 0001 et 0002.

begin;

-- ---------- Documents libres ----------
create table if not exists public.user_documents (
  user_id    uuid not null references auth.users (id) on delete cascade,
  key        text not null check (key in ('names', 'custom-dua')),
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.user_documents enable row level security;

-- ---------- Heure serveur de chaque écriture ----------
alter table public.settings          add column if not exists synced_at timestamptz not null default now();
alter table public.day_logs          add column if not exists synced_at timestamptz not null default now();
alter table public.weekly_reviews    add column if not exists synced_at timestamptz not null default now();
alter table public.faith_assessments add column if not exists synced_at timestamptz not null default now();
alter table public.user_documents    add column if not exists synced_at timestamptz not null default now();

create index if not exists settings_sync_idx          on public.settings          (user_id, synced_at);
create index if not exists day_logs_sync_idx          on public.day_logs          (user_id, synced_at);
create index if not exists weekly_reviews_sync_idx    on public.weekly_reviews    (user_id, synced_at);
create index if not exists faith_assessments_sync_idx on public.faith_assessments (user_id, synced_at);
create index if not exists user_documents_sync_idx    on public.user_documents    (user_id, synced_at);

-- ---------- Garde de synchronisation ----------
create or replace function public.sync_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Une horloge d'appareil en avance ne doit pas gagner tous les conflits futurs.
  new.updated_at := least(new.updated_at, now() + interval '2 minutes');

  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id then
      raise exception 'user_id ne peut pas changer';
    end if;
    -- Version plus ancienne que celle du serveur : écriture ignorée sans erreur.
    if new.updated_at < old.updated_at then
      return null;
    end if;
  end if;

  new.synced_at := clock_timestamp();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['settings', 'day_logs', 'weekly_reviews', 'faith_assessments', 'user_documents'] loop
    execute format('drop trigger if exists sync_guard on public.%I', t);
    execute format(
      'create trigger sync_guard before insert or update on public.%I for each row execute function public.sync_guard()', t);
  end loop;
end;
$$;

-- ---------- Limites de taille et de format ----------
alter table public.day_logs drop constraint if exists day_logs_limits;
alter table public.day_logs add constraint day_logs_limits check (
  jsonb_typeof(entries) = 'object'
  and pg_column_size(entries) <= 32768
  and char_length(note) <= 10000
);

alter table public.weekly_reviews drop constraint if exists weekly_reviews_limits;
alter table public.weekly_reviews add constraint weekly_reviews_limits check (
  char_length(stable) <= 10000 and char_length(fragile) <= 10000 and char_length(repair) <= 10000
);

alter table public.faith_assessments drop constraint if exists faith_assessments_limits;
alter table public.faith_assessments add constraint faith_assessments_limits check (
  char_length(id) between 1 and 64
  and jsonb_typeof(ratings) = 'object'
  and pg_column_size(ratings) <= 32768
);

alter table public.user_documents drop constraint if exists user_documents_limits;
alter table public.user_documents add constraint user_documents_limits check (
  pg_column_size(value) <= 262144
);

-- ---------- Politiques RLS : uniquement ses propres lignes, uniquement connecté ----------
drop policy if exists "settings: own rows" on public.settings;
drop policy if exists "day_logs: own rows" on public.day_logs;
drop policy if exists "weekly_reviews: own rows" on public.weekly_reviews;
drop policy if exists "faith_assessments: own rows" on public.faith_assessments;
drop policy if exists "user_documents: own rows" on public.user_documents;

create policy "settings: own rows" on public.settings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "day_logs: own rows" on public.day_logs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "weekly_reviews: own rows" on public.weekly_reviews for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "faith_assessments: own rows" on public.faith_assessments for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "user_documents: own rows" on public.user_documents for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Aucun accès pour les visiteurs non connectés, même par erreur de politique.
revoke all on public.settings, public.day_logs, public.weekly_reviews, public.faith_assessments, public.user_documents
  from anon;
grant select, insert, update, delete
  on public.settings, public.day_logs, public.weekly_reviews, public.faith_assessments, public.user_documents
  to authenticated;

-- ---------- Suppression de son propre compte ----------
-- Les lignes des tables ci-dessus partent avec le compte (on delete cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'non connecté';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

commit;
