-- Application « Lire le Coran » : la progression suit le compte.
--
-- Ajoute le document « reading » à ceux que user_documents accepte.
-- À exécuter une fois dans Supabase → SQL Editor, après 0004 (et 0005 si tu utilises les notifications).

begin;

alter table public.user_documents drop constraint if exists user_documents_key_check;
alter table public.user_documents add constraint user_documents_key_check
  check (key in ('names', 'custom-dua', 'fasting', 'reading'));

commit;
