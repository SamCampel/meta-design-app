-- Reforço de segurança (checkup de 30/11/2026)

-- rls_auto_enable() é a função do gatilho que liga o RLS em tabelas novas.
-- Ela roda sozinha pelo gatilho do banco; ninguém da API precisa chamá-la.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- delete_my_account() continua liberada só para usuários logados (é o botão
-- "Apagar conta", exigido pela Google Play) e só apaga a conta de quem chama.
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Impede que um usuário troque o dono (user_id) de uma linha já existente.
-- As policies já barram isso no WITH CHECK; aqui é uma segunda camada.
create or replace function public.lock_user_id()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'user_id não pode ser alterado';
  end if;
  return new;
end;
$$;

revoke execute on function public.lock_user_id() from public, anon, authenticated;

create trigger lock_user_id before update on public.habits for each row execute function public.lock_user_id();
create trigger lock_user_id before update on public.habit_logs for each row execute function public.lock_user_id();
create trigger lock_user_id before update on public.tasks for each row execute function public.lock_user_id();
create trigger lock_user_id before update on public.jobs for each row execute function public.lock_user_id();
create trigger lock_user_id before update on public.weekly_reviews for each row execute function public.lock_user_id();
create trigger lock_user_id before update on public.saved_ideas for each row execute function public.lock_user_id();

-- Visitantes sem login (role anon) não precisam de nenhum acesso às tabelas.
revoke all on all tables in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;
