-- Configurações do site (link/APK do app), bucket privado e consulta pública
-- de cadastro aprovado por CNPJ.

create table if not exists public.configuracoes (
  id smallint primary key default 1 check (id = 1),
  app_source text not null default 'url' check (app_source in ('url', 'file')),
  app_download_url text,
  app_file_path text,
  app_file_name text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.configuracoes (id)
values (1)
on conflict (id) do nothing;

create or replace function public.set_configuracoes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists configuracoes_set_updated_at on public.configuracoes;
create trigger configuracoes_set_updated_at
  before update on public.configuracoes
  for each row execute function public.set_configuracoes_updated_at();

alter table public.configuracoes enable row level security;

-- Leitura pública (a landing precisa saber se há app disponível).
drop policy if exists "configuracoes_select_public" on public.configuracoes;
create policy "configuracoes_select_public"
  on public.configuracoes
  for select
  to anon, authenticated
  using (true);

-- Somente usuários autenticados (admin) podem alterar.
drop policy if exists "configuracoes_update_authenticated" on public.configuracoes;
create policy "configuracoes_update_authenticated"
  on public.configuracoes
  for update
  to authenticated
  using (true)
  with check (true);

grant select on table public.configuracoes to anon, authenticated;
grant update on table public.configuracoes to authenticated;

-- Bucket privado para o APK. O download é entregue por URL assinada
-- pela Edge Function `app-download`.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'app-downloads',
  'app-downloads',
  false,
  104857600,
  array['application/vnd.android.package-archive', 'application/octet-stream']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "app_downloads_select_authenticated" on storage.objects;
create policy "app_downloads_select_authenticated"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'app-downloads');

drop policy if exists "app_downloads_insert_authenticated" on storage.objects;
create policy "app_downloads_insert_authenticated"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'app-downloads');

drop policy if exists "app_downloads_update_authenticated" on storage.objects;
create policy "app_downloads_update_authenticated"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'app-downloads')
  with check (bucket_id = 'app-downloads');

drop policy if exists "app_downloads_delete_authenticated" on storage.objects;
create policy "app_downloads_delete_authenticated"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'app-downloads');

-- Consulta pública e enxuta para saber se um CNPJ já foi aprovado.
-- Devolve apenas o protocolo, sem expor a tabela de solicitações.
create or replace function public.consultar_cadastro_aprovado(p_cnpj text)
returns table (protocolo text)
language sql
security definer
set search_path = public
stable
as $$
  select s.protocolo
  from public.solicitacoes s
  where s.cnpj = regexp_replace(coalesce(p_cnpj, ''), '\D', '', 'g')
    and s.status = 'aprovado'
  order by s.created_at desc
  limit 1;
$$;

revoke all on function public.consultar_cadastro_aprovado(text) from public;
grant execute on function public.consultar_cadastro_aprovado(text) to anon, authenticated;

-- Nota: em produção, restrinja as policies de `authenticated` a um papel de
-- admin (ex.: `app_metadata.role = 'admin'`) em vez de qualquer usuário logado.
