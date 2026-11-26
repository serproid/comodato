-- Etapa final de escolha do comodato: todos os equipamentos do catálogo,
-- com limite de dois por cadastro.

alter table public.solicitacoes
  add column if not exists equipamentos_selecionados text[] not null default '{}'::text[];

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'solicitacoes_equipamentos_max_chk') then
    alter table public.solicitacoes
      add constraint solicitacoes_equipamentos_max_chk
      check (coalesce(array_length(equipamentos_selecionados, 1), 0) <= 2);
  end if;
end;
$$;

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
  v_equipamentos text[];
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

  if not v_aceite then
    raise exception 'É necessário autorizar o contato.';
  end if;

  if jsonb_typeof(coalesce(p_payload -> 'equipamentos_selecionados', '[]'::jsonb)) <> 'array' then
    raise exception 'Equipamentos inválidos.';
  end if;

  select coalesce(array_agg(distinct btrim(value)), '{}'::text[])
  into v_equipamentos
  from jsonb_array_elements_text(
    coalesce(p_payload -> 'equipamentos_selecionados', '[]'::jsonb)
  ) as t(value)
  where btrim(value) <> '';

  if coalesce(array_length(v_equipamentos, 1), 0) not between 1 and 2 then
    raise exception 'Selecione um ou dois equipamentos.';
  end if;

  if not (
    v_equipamentos <@ ARRAY[
      'Geladeira vertical 1 porta',
      'Geladeira vertical 2 portas',
      'Geladeira vertical 3 portas',
      'Balcão refrigerado',
      'Expositor compacto',
      'Expositor de balcão',
      'Cooler',
      'Post-Mix',
      'Mesas e cadeiras'
    ]::text[]
  ) then
    raise exception 'Equipamento inválido.';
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
    equipamentos_selecionados,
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
    left(array_to_string(v_equipamentos, '; '), 160),
    v_equipamentos,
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

analyze public.solicitacoes;
