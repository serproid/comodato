import type { SolicitacaoRow } from '@/lib/database.types'
import { onlyDigits } from '@/lib/format'
import { supabase } from '@/lib/supabase'

export type SolicitacaoStatus = 'novo' | 'em_analise' | 'aprovado' | 'reprovado' | 'concluido'

export type SolicitacaoTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger'

export const statusMeta: Record<SolicitacaoStatus, { label: string; tone: SolicitacaoTone }> = {
  novo: { label: 'Novo', tone: 'brand' },
  em_analise: { label: 'Em análise', tone: 'warning' },
  aprovado: { label: 'Aprovado', tone: 'success' },
  reprovado: { label: 'Reprovado', tone: 'danger' },
  concluido: { label: 'Concluído', tone: 'neutral' },
}

export const statusFilterOptions: { value: 'todos' | SolicitacaoStatus; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'novo', label: 'Novos' },
  { value: 'em_analise', label: 'Em análise' },
  { value: 'aprovado', label: 'Aprovados' },
  { value: 'reprovado', label: 'Reprovados' },
  { value: 'concluido', label: 'Concluídos' },
]

export const statusActionOrder: SolicitacaoStatus[] = [
  'aprovado',
  'em_analise',
  'reprovado',
  'concluido',
  'novo',
]

export type SolicitacoesPageParams = {
  page: number
  pageSize: number
  query: string
  status: 'todos' | SolicitacaoStatus
}

export type SolicitacoesPage = {
  rows: SolicitacaoRow[]
  count: number
}

export type SolicitacoesStats = {
  total: number
  aprovados: number
  emAnalise: number
  reprovados: number
  concluidos: number
  novos: number
  mensal: { mes: string; total: number }[]
}

export function getStatusMeta(status: string) {
  return statusMeta[status as SolicitacaoStatus] ?? { label: status, tone: 'neutral' as const }
}

function normalizeSearchTerm(value: string) {
  const cleaned = value.trim()
  if (!cleaned) return ''

  const digits = onlyDigits(cleaned)
  if (digits.length > 0 && !/[a-z]/i.test(cleaned)) {
    return digits
  }

  return cleaned.toLowerCase().replace(/[%_]/g, ' ').trim().slice(0, 80)
}

export async function fetchSolicitacoesPage({
  page,
  pageSize,
  query,
  status,
}: SolicitacoesPageParams): Promise<SolicitacoesPage> {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  let request = supabase.from('solicitacoes').select('*', { count: 'exact' })

  if (status !== 'todos') {
    request = request.eq('status', status)
  }

  const term = normalizeSearchTerm(query)
  if (term) {
    request = request.ilike('search_text', `%${term}%`)
  }

  const from = (page - 1) * pageSize

  const { data, count, error } = await request
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, from + pageSize - 1)

  if (error) {
    throw new Error(error.message)
  }

  return { rows: data ?? [], count: count ?? 0 }
}

export async function fetchRecentSolicitacoes(limit = 5): Promise<SolicitacaoRow[]> {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  const { data, error } = await supabase
    .from('solicitacoes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function fetchSolicitacoesStats(): Promise<SolicitacoesStats> {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  const { data, error } = await supabase.rpc('solicitacoes_stats')

  if (error) {
    throw new Error(error.message)
  }

  const stats = data ?? {
    total: 0,
    aprovados: 0,
    em_analise: 0,
    reprovados: 0,
    concluidos: 0,
    novos: 0,
    mensal: [],
  }

  return {
    total: stats.total ?? 0,
    aprovados: stats.aprovados ?? 0,
    emAnalise: stats.em_analise ?? 0,
    reprovados: stats.reprovados ?? 0,
    concluidos: stats.concluidos ?? 0,
    novos: stats.novos ?? 0,
    mensal: Array.isArray(stats.mensal) ? stats.mensal : [],
  }
}

export async function updateSolicitacaoStatus(
  id: string,
  status: SolicitacaoStatus,
): Promise<SolicitacaoRow> {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  const { data, error } = await supabase
    .from('solicitacoes')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  if (!data) {
    throw new Error('Cadastro não encontrado.')
  }

  return data
}
