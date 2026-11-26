import { AlertTriangle, ClipboardList, Database, Loader2, RefreshCw, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { RegistrationDetailsModal } from '@/components/admin/RegistrationDetailsModal'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import type { SolicitacaoRow } from '@/lib/database.types'
import { formatCnpj, formatDate, formatPhone } from '@/lib/format'
import {
  fetchSolicitacoesPage,
  fetchSolicitacoesStats,
  getStatusMeta,
  statusFilterOptions,
  type SolicitacaoStatus,
  type SolicitacoesStats,
} from '@/lib/solicitacoes'
import { isSupabaseConfigured } from '@/lib/supabase'

const PAGE_SIZE = 20

export function RegistrationsPage() {
  const [rows, setRows] = useState<SolicitacaoRow[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<SolicitacoesStats | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'todos' | SolicitacaoStatus>('todos')
  const [page, setPage] = useState(1)
  const [refreshToken, setRefreshToken] = useState(0)
  const [selected, setSelected] = useState<SolicitacaoRow | null>(null)

  const refreshStats = useCallback(() => {
    if (!isSupabaseConfigured) return

    fetchSolicitacoesStats()
      .then(setStats)
      .catch((statsError) => {
        console.error('[admin] falha ao carregar estatísticas', statsError)
      })
  }, [])

  useEffect(() => {
    refreshStats()
  }, [refreshStats])

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true

    const timeout = window.setTimeout(() => {
      setLoading(true)

      fetchSolicitacoesPage({ page, pageSize: PAGE_SIZE, query, status: statusFilter })
        .then(({ rows: nextRows, count }) => {
          if (!active) return
          setRows(nextRows)
          setTotal(count)
          setError('')
        })
        .catch((loadError) => {
          if (!active) return
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Não foi possível carregar os cadastros.',
          )
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [page, query, statusFilter, refreshToken])

  function handleQueryChange(value: string) {
    setQuery(value)
    setPage(1)
  }

  function handleStatusChange(value: 'todos' | SolicitacaoStatus) {
    setStatusFilter(value)
    setPage(1)
  }

  function handleRefresh() {
    setLoading(true)
    setRefreshToken((current) => current + 1)
    refreshStats()
  }

  function handleUpdated(updated: SolicitacaoRow) {
    setSelected(updated)
    setRefreshToken((current) => current + 1)
    refreshStats()
  }

  const counts: Record<'todos' | SolicitacaoStatus, number> = {
    todos: stats?.total ?? 0,
    novo: stats?.novos ?? 0,
    em_analise: stats?.emAnalise ?? 0,
    aprovado: stats?.aprovados ?? 0,
    reprovado: stats?.reprovados ?? 0,
    concluido: stats?.concluidos ?? 0,
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasFilters = query.trim() !== '' || statusFilter !== 'todos'

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Cadastros</h2>
          <p className="mt-1 text-sm text-slate-600">
            Estabelecimentos que se cadastraram para receber o comodato e baixar o aplicativo.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={!isSupabaseConfigured || loading}
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          Atualizar
        </Button>
      </div>

      {!isSupabaseConfigured ? (
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Database className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Conecte o Supabase para ver os cadastros
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>,
                aplique as migrations e entre com o usuário admin. Os cadastros enviados pela
                landing aparecerão aqui.
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {isSupabaseConfigured ? (
        <>
          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-4">
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => handleQueryChange(event.target.value)}
                  placeholder="Buscar por nome, CNPJ, cidade ou e-mail"
                  className="focus:border-brand-500 focus:ring-brand-500/15 h-11 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {statusFilterOptions.map((option) => {
                  const active = statusFilter === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleStatusChange(option.value)}
                      className={cn(
                        'inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors',
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      {option.label}
                      <span
                        className={cn(
                          'ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                          active ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500',
                        )}
                      >
                        {counts[option.value]}
                      </span>
                    </button>
                  )
                })}
              </div>

              <p className="text-xs text-slate-500">
                {total} cadastro(s) no total · {PAGE_SIZE} por página
              </p>
            </div>
          </Card>

          {loading ? (
            <Card className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
              <Loader2 className="size-5 animate-spin" />
              Carregando cadastros...
            </Card>
          ) : null}

          {!loading && error ? (
            <Card className="p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Não foi possível carregar os cadastros
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{error}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleRefresh}
                    className="mt-3"
                  >
                    <RefreshCw className="size-3.5" />
                    Tentar novamente
                  </Button>
                </div>
              </div>
            </Card>
          ) : null}

          {!loading && !error && rows.length === 0 ? (
            <Card className="flex flex-col items-center justify-center p-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                {!hasFilters ? <ClipboardList className="size-6" /> : <Search className="size-6" />}
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">
                {!hasFilters ? 'Nenhum cadastro recebido ainda' : 'Nenhum cadastro encontrado'}
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                {!hasFilters
                  ? 'Quando um cliente enviar o cadastro pela landing, ele aparecerá aqui.'
                  : 'Ajuste a busca ou o filtro de status para encontrar o cadastro.'}
              </p>
            </Card>
          ) : null}

          {!loading && !error && rows.length > 0 ? (
            <>
              <div className="grid gap-4 md:hidden">
                {rows.map((row) => {
                  const meta = getStatusMeta(row.status)

                  return (
                    <Card key={row.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-slate-900">
                            {row.nome_fantasia || row.razao_social || 'Estabelecimento'}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{formatCnpj(row.cnpj)}</p>
                        </div>
                        <Badge tone={meta.tone} className="shrink-0">
                          {meta.label}
                        </Badge>
                      </div>

                      <div className="mt-3 space-y-1 text-sm text-slate-600">
                        <p>
                          {row.cidade} / {row.estado}
                        </p>
                        <p className="truncate">{row.email}</p>
                        <p>{formatPhone(row.whatsapp)}</p>
                        <p className="text-slate-500">{row.equipamento_interesse}</p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">{formatDate(row.created_at)}</span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {row.protocolo}
                        </span>
                      </div>

                      <Button
                        type="button"
                        variant="secondary"
                        className="mt-3 w-full"
                        onClick={() => setSelected(row)}
                      >
                        Ver detalhes
                      </Button>
                    </Card>
                  )
                })}
              </div>

              <Card className="hidden overflow-hidden md:block">
                <div className="nice-scroll overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-5 py-3 font-medium">Estabelecimento</th>
                        <th className="px-5 py-3 font-medium">Contato</th>
                        <th className="px-5 py-3 font-medium">Local</th>
                        <th className="px-5 py-3 font-medium">Equipamento</th>
                        <th className="px-5 py-3 font-medium">Cadastro</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row) => {
                        const meta = getStatusMeta(row.status)

                        return (
                          <tr key={row.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-slate-900">
                                {row.nome_fantasia || row.razao_social || 'Estabelecimento'}
                              </p>
                              <p className="text-xs text-slate-500">{formatCnpj(row.cnpj)}</p>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="max-w-52 truncate text-slate-700">{row.email}</p>
                              <p className="text-xs text-slate-500">{formatPhone(row.whatsapp)}</p>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">
                              {row.cidade} / {row.estado}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">
                              {row.equipamento_interesse}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700">
                              {formatDate(row.created_at)}
                            </td>
                            <td className="px-5 py-3.5">
                              <Badge tone={meta.tone}>{meta.label}</Badge>
                            </td>
                            <td className="px-5 py-3.5">
                              <button
                                type="button"
                                onClick={() => setSelected(row)}
                                className="inline-flex min-h-10 items-center rounded-full border border-slate-300 px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
                              >
                                Ver
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Página {page} de {totalPages} · {total} cadastro(s)
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 flex-1 sm:flex-none"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page <= 1 || loading}
                  >
                    Anterior
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 flex-1 sm:flex-none"
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    disabled={page >= totalPages || loading}
                  >
                    Próxima
                  </Button>
                </div>
              </Card>
            </>
          ) : null}
        </>
      ) : null}

      {selected ? (
        <RegistrationDetailsModal
          registration={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      ) : null}
    </div>
  )
}
