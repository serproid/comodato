-- Cadastros enviados pelo formulário da landing (equipamentos em comodato).
-- O app grava status 'aprovado' para manter o fluxo da tela de aprovação;
-- ajuste quando houver análise comercial antes de aprovar.

create table if not exists public.solicitacoes (
  id uuid primary key default gen_random_uuid(),
  protocolo text not null unique,
  cnpj text not null,
  razao_social text,
  situacao_cadastral text,
  cep text not null,
  nome_fantasia text not null,
  endereco text not null,
  numero text not null,
  complemento text,
  bairro text not null,
  cidade text not null,
  estado text not null,
  email text not null,
  telefone text not null,
  whatsapp text not null,
  tipo_atendimento text not null,
  faixa_faturamento text not null,
  horario_funcionamento text not null,
  restricao_entrega boolean not null default false,
  equipamento_interesse text not null,
  observacoes text,
  aceite_privacidade boolean not null default false,
  status text not null default 'novo' check (
    status in ('novo', 'em_analise', 'aprovado', 'reprovado', 'concluido')
  ),
  origem text not null default 'site',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists solicitacoes_created_at_idx on public.solicitacoes (created_at desc);
create index if not exists solicitacoes_cnpj_idx on public.solicitacoes (cnpj);
create index if not exists solicitacoes_status_idx on public.solicitacoes (status);

create or replace function public.set_solicitacoes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists solicitacoes_set_updated_at on public.solicitacoes;
create trigger solicitacoes_set_updated_at
  before update on public.solicitacoes
  for each row execute function public.set_solicitacoes_updated_at();

alter table public.solicitacoes enable row level security;

-- A landing (anon) só pode inserir. Leitura/edição ficam para usuários autenticados
-- (painel admin). Em produção, troque `using (true)` por uma checagem de papel/admin.
drop policy if exists "solicitacoes_insert_public" on public.solicitacoes;
create policy "solicitacoes_insert_public"
  on public.solicitacoes
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "solicitacoes_select_authenticated" on public.solicitacoes;
create policy "solicitacoes_select_authenticated"
  on public.solicitacoes
  for select
  to authenticated
  using (true);

drop policy if exists "solicitacoes_update_authenticated" on public.solicitacoes;
create policy "solicitacoes_update_authenticated"
  on public.solicitacoes
  for update
  to authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant insert on table public.solicitacoes to anon, authenticated;
grant select, update on table public.solicitacoes to authenticated;

-- Spam: inserts anônimos precisam de proteção (Turnstile via Edge Function ou
-- validação no Worker) antes de abrir o formulário ao público.
