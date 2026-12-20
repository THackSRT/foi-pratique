-- Notifications « push » : rappels reçus application fermée.
--
-- Chaque appareil qui active les notifications enregistre son abonnement (push_subscriptions)
-- et le planning de ses 7 prochains jours (push_agenda), calculé par l'application
-- (horaires de prière du lieu, jeûnes choisis, rappels personnels). Une fonction serveur
-- (supabase/functions/send-reminders), lancée chaque minute, envoie ce qui est dû.
--
-- À exécuter une fois dans Supabase → SQL Editor, après 0001 à 0004.

begin;

create table if not exists public.push_subscriptions (
  user_id    uuid not null references auth.users (id) on delete cascade,
  endpoint   text not null,
  p256dh     text not null,
  auth       text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, endpoint),
  constraint push_subscriptions_limits check (
    char_length(endpoint) between 20 and 1000
    and char_length(p256dh) between 20 and 200
    and char_length(auth) between 8 and 100
    and endpoint like 'https://%'
  )
);

create table if not exists public.push_agenda (
  user_id  uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  tag      text not null,
  title    text not null,
  body     text not null,
  path     text not null,
  at       timestamptz not null,
  sent_at  timestamptz,
  primary key (user_id, endpoint, tag),
  foreign key (user_id, endpoint) references public.push_subscriptions (user_id, endpoint) on delete cascade,
  constraint push_agenda_limits check (
    char_length(tag) between 1 and 80
    and char_length(title) between 1 and 120
    and char_length(body) <= 300
    and char_length(path) between 1 and 200
    and path like '/%'
  )
);

create index if not exists push_agenda_due_idx on public.push_agenda (at) where sent_at is null;

alter table public.push_subscriptions enable row level security;
alter table public.push_agenda        enable row level security;

drop policy if exists "push_subscriptions: own rows" on public.push_subscriptions;
drop policy if exists "push_agenda: own rows" on public.push_agenda;
create policy "push_subscriptions: own rows" on public.push_subscriptions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push_agenda: own rows" on public.push_agenda for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.push_subscriptions, public.push_agenda from anon;

-- Remplace le planning à venir d'un appareil, sans rejouer ce qui a déjà été envoyé.
create or replace function public.replace_push_agenda(p_endpoint text, p_items jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 300 then
    raise exception 'planning invalide';
  end if;

  -- Ce qui n'est plus voulu (rappel désactivé, horaire changé) et n'est pas parti.
  delete from public.push_agenda a
  where a.user_id = (select auth.uid())
    and a.endpoint = p_endpoint
    and a.sent_at is null
    and not exists (
      select 1 from jsonb_to_recordset(p_items) as i(tag text, "at" timestamptz)
      where i.tag = a.tag and i."at" = a.at
    );

  -- Ajoute ou met à jour ; une notification déjà envoyée n'est pas rejouée.
  insert into public.push_agenda (user_id, endpoint, tag, title, body, path, at)
  select (select auth.uid()), p_endpoint, i.tag, i.title, i.body, i.path, i."at"
  from jsonb_to_recordset(p_items) as i(tag text, title text, body text, path text, "at" timestamptz)
  on conflict (user_id, endpoint, tag) do update
    set title = excluded.title, body = excluded.body, path = excluded.path, at = excluded.at
    where public.push_agenda.sent_at is null;

  -- Ménage : plus d'un jour de retard.
  delete from public.push_agenda
  where user_id = (select auth.uid()) and endpoint = p_endpoint and at < now() - interval '1 day';
end;
$$;

revoke all on function public.replace_push_agenda(text, jsonb) from public, anon;
grant execute on function public.replace_push_agenda(text, jsonb) to authenticated;

commit;
