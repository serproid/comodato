-- Auditoria de performance e segurança:
-- busca com pg_trgm, índices para paginação, unicidade de CNPJ aprovado,
-- constraints, RPC segura de cadastro e RLS restrita ao papel admin.

create extension if not exists pg_trgm;

alter table public.solicitacoes
  add column if not exists search_text text generated always as (
    lower(
      coalesce(nome_fantasia, '') || ' ' ||
      coalesce(razao_social, '') || ' ' ||
      coalesce(cnpj, '') || ' ' ||
      coalesce(email, '') || ' ' ||
      coalesce(cidade, '') || ' ' ||
      coalesce(telefone, '') || ' ' ||
      coalesce(whatsapp, '') || ' ' ||
      coalesce(protocolo, '') || ' ' ||
      coalesce(equipamento_interesse, '')
    )
  ) stored;

create index if not exists solicitacoes_search_text_trgm_idx
  on public.solicitacoes using gin (search_text gin_trgm_ops);

drop index if exists public.solicitacoes_created_at_idx;
drop index if exists public.solicitacoes_status_idx;
drop index if exists public.solicitacoes_cnpj_idx;

create index if not exists solicitacoes_created_at_id_idx
  on public.solicitacoes (created_at desc, id desc);

create index if not exists solicitacoes_status_created_at_id_idx
  on public.solicitacoes (status, created_at desc, id desc);

create unique index if not exists solicitacoes_cnpj_aprovado_uidx
  on public.solicitacoes (cnpj)
  where status = 'aprovado';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_cnpj_digits_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_cnpj_digits_chk check (cnpj ~ '^[0-9]{14}$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_cep_digits_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_cep_digits_chk check (cep ~ '^[0-9]{8}$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_estado_uf_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_estado_uf_chk check (estado ~ '^[A-Z]{2}$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_email_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_email_chk check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_telefone_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_telefone_chk check (telefone ~ '^[0-9]{10,11}$');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_whatsapp_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_whatsapp_chk check (whatsapp ~ '^[0-9]{10,11}$');
  end if;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "solicitacoes_insert_public" on public.solicitacoes;
drop policy if exists "solicitacoes_select_authenticated" on public.solicitacoes;
drop policy if exists "solicitacoes_update_authenticated" on public.solicitacoes;
drop policy if exists "solicitacoes_select_admin" on public.solicitacoes;
drop policy if exists "solicitacoes_update_admin" on public.solicitacoes;
drop policy if exists "configuracoes_update_authenticated" on public.configuracoes;
drop policy if exists "configuracoes_update_admin" on public.configuracoes;

revoke insert on table public.solicitacoes from anon, authenticated;

create policy "solicitacoes_select_admin"
  on public.solicitacoes
  for select
  to authenticated
  using (public.is_admin());

create policy "solicitacoes_update_admin"
  on public.solicitacoes
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "configuracoes_update_admin"
  on public.configuracoes
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "app_downloads_select_authenticated" on storage.objects;
drop policy if exists "app_downloads_insert_authenticated" on storage.objects;
drop policy if exists "app_downloads_update_authenticated" on storage.objects;
drop policy if exists "app_downloads_delete_authenticated" on storage.objects;
drop policy if exists "app_downloads_select_admin" on storage.objects;
drop policy if exists "app_downloads_insert_admin" on storage.objects;
drop policy if exists "app_downloads_update_admin" on storage.objects;
drop policy if exists "app_downloads_delete_admin" on storage.objects;

create policy "app_downloads_select_admin"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'app-downloads' and public.is_admin());

create policy "app_downloads_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'app-downloads' and public.is_admin());

create policy "app_downloads_update_admin"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'app-downloads' and public.is_admin())
  with check (bucket_id = 'app-downloads' and public.is_admin());

create policy "app_downloads_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'app-downloads' and public.is_admin());

create or replace function public.criar_solicitacao(p_payload jsonb)
returns table (protocolo text, ja_existia boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cnpj text := regexp_replace(coalesce(p_payload ->> 'cnpj', ''), '\D', '', 'g');
  v_cep text := regexp_replace(coalesce(p_payload ->> 'cep', ''), '\D', '', 'g');
  v_nome text := btrim(coalesce(p_payload ->> 'nome_fantasia', ''));
  v_email text := lower(btrim(coalesce(p_payload ->> 'email', '')));
  v_telefone text := regexp_replace(coalesce(p_payload ->> 'telefone', p_payload ->> 'whatsapp', ''), '\D', '', 'g');
  v_whatsapp text := regexp_replace(coalesce(p_payload ->> 'whatsapp', p_payload ->> 'telefone', ''), '\D', '', 'g');
  v_estado text := upper(btrim(coalesce(p_payload ->> 'estado', '')));
  v_aceite boolean := coalesce((p_payload ->> 'aceite_privacidade')::boolean, false);
  v_existing text;
  v_protocol text;
begin
  if p_payload is null then
    raise exception 'Payload inválido.';
  end if;

  if length(v_cnpj) <> 14 then
    raise exception 'CNPJ inválido.';
  end if;

  if length(v_cep) <> 8 then
    raise exception 'CEP inválido.';
  end if;

  if v_nome = '' then
    raise exception 'Informe o nome do estabelecimento.';
  end if;

  if btrim(coalesce(p_payload ->> 'endereco', '')) = '' then
    raise exception 'Informe o endereço.';
  end if;

  if btrim(coalesce(p_payload ->> 'numero', '')) = '' then
    raise exception 'Informe o número.';
  end if;

  if btrim(coalesce(p_payload ->> 'bairro', '')) = '' then
    raise exception 'Informe o bairro.';
  end if;

  if btrim(coalesce(p_payload ->> 'cidade', '')) = '' then
    raise exception 'Informe a cidade.';
  end if;

  if length(v_estado) <> 2 then
    raise exception 'UF inválida.';
  end if;

  if v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'E-mail inválido.';
  end if;

  if length(v_telefone) < 10 or length(v_telefone) > 11 then
    raise exception 'Telefone inválido.';
  end if;

  if btrim(coalesce(p_payload ->> 'tipo_atendimento', '')) = '' then
    raise exception 'Informe o tipo de atendimento.';
  end if;

  if btrim(coalesce(p_payload ->> 'faixa_faturamento', '')) = '' then
    raise exception 'Informe o faturamento.';
  end if;

  if btrim(coalesce(p_payload ->> 'horario_funcionamento', '')) = '' then
    raise exception 'Informe o horário.';
  end if;

  if btrim(coalesce(p_payload ->> 'equipamento_interesse', '')) = '' then
    raise exception 'Informe o equipamento.';
  end if;

  if not v_aceite then
    raise exception 'É necessário autorizar o contato.';
  end if;

  select s.protocolo into v_existing
  from public.solicitacoes s
  where s.cnpj = v_cnpj and s.status = 'aprovado'
  limit 1;

  if v_existing is not null then
    protocolo := v_existing;
    ja_existia := true;
    return next;
    return;
  end if;

  v_protocol := 'SOL-' || upper(substr(md5(random()::text || clock_timestamp()::text || v_cnpj), 1, 6));

  insert into public.solicitacoes (
    protocolo,
    cnpj,
    razao_social,
    situacao_cadastral,
    cep,
    nome_fantasia,
    endereco,
    numero,
    complemento,
    bairro,
    cidade,
    estado,
    email,
    telefone,
    whatsapp,
    tipo_atendimento,
    faixa_faturamento,
    horario_funcionamento,
    restricao_entrega,
    equipamento_interesse,
    observacoes,
    aceite_privacidade,
    status,
    origem
  ) values (
    v_protocol,
    v_cnpj,
    nullif(btrim(coalesce(p_payload ->> 'razao_social', '')), ''),
    nullif(btrim(coalesce(p_payload ->> 'situacao_cadastral', '')), ''),
    v_cep,
    v_nome,
    left(btrim(p_payload ->> 'endereco'), 200),
    left(btrim(p_payload ->> 'numero'), 30),
    nullif(left(btrim(coalesce(p_payload ->> 'complemento', '')), 120), ''),
    left(btrim(p_payload ->> 'bairro'), 120),
    left(btrim(p_payload ->> 'cidade'), 120),
    v_estado,
    v_email,
    v_telefone,
    v_whatsapp,
    left(btrim(p_payload ->> 'tipo_atendimento'), 80),
    left(btrim(p_payload ->> 'faixa_faturamento'), 80),
    left(btrim(p_payload ->> 'horario_funcionamento'), 200),
    coalesce((p_payload ->> 'restricao_entrega')::boolean, false),
    left(btrim(p_payload ->> 'equipamento_interesse'), 160),
    nullif(left(btrim(coalesce(p_payload ->> 'observacoes', '')), 1000), ''),
    v_aceite,
    'aprovado',
    'site'
  );

  protocolo := v_protocol;
  ja_existia := false;
  return next;
exception
  when unique_violation then
    select s.protocolo into v_existing
    from public.solicitacoes s
    where s.cnpj = v_cnpj and s.status = 'aprovado'
    limit 1;

    if v_existing is null then
      raise;
    end if;

    protocolo := v_existing;
    ja_existia := true;
    return next;
end;
$$;

revoke all on function public.criar_solicitacao(jsonb) from public;
grant execute on function public.criar_solicitacao(jsonb) to anon, authenticated;

create or replace function public.solicitacoes_stats()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with base as (
    select status, created_at from public.solicitacoes
  ),
  stats as (
    select
      count(*)::int as total,
      count(*) filter (where status = 'aprovado')::int as aprovados,
      count(*) filter (where status = 'em_analise')::int as em_analise,
      count(*) filter (where status = 'reprovado')::int as reprovados,
      count(*) filter (where status = 'concluido')::int as concluidos,
      count(*) filter (where status = 'novo')::int as novos
    from base
  ),
  months as (
    select to_char(m.month, 'YYYY-MM') as mes, count(b.created_at)::int as total
    from generate_series(
      date_trunc('month', now()) - interval '5 months',
      date_trunc('month', now()),
      interval '1 month'
    ) as m(month)
    left join base b on date_trunc('month', b.created_at) = m.month
    group by m.month
    order by m.month
  )
  select jsonb_build_object(
    'total', stats.total,
    'aprovados', stats.aprovados,
    'em_analise', stats.em_analise,
    'reprovados', stats.reprovados,
    'concluidos', stats.concluidos,
    'novos', stats.novos,
    'mensal', coalesce(
      (select jsonb_agg(jsonb_build_object('mes', mes, 'total', total) order by mes) from months),
      '[]'::jsonb
    )
  )
  from stats;
$$;

revoke all on function public.solicitacoes_stats() from public;
grant execute on function public.solicitacoes_stats() to authenticated;

analyze public.solicitacoes;
