import type { SolicitacaoRow } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'

export const SOLICITACAO_LIMIT = 500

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

export function getStatusMeta(status: string) {
  return statusMeta[status as SolicitacaoStatus] ?? { label: status, tone: 'neutral' as const }
}

export async function fetchSolicitacoes(): Promise<SolicitacaoRow[]> {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  const { data, error } = await supabase
    .from('solicitacoes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(SOLICITACAO_LIMIT)

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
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
