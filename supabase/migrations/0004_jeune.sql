-- Application Jeûne : les jours de jeûne à rattraper (qaḍāʾ) suivent le compte.
--
-- Ajoute le document « fasting » à ceux que user_documents accepte.
-- À exécuter une fois dans Supabase → SQL Editor, après 0003.

begin;

alter table public.user_documents drop constraint if exists user_documents_key_check;
alter table public.user_documents add constraint user_documents_key_check
  check (key in ('names', 'custom-dua', 'fasting'));

commit;
