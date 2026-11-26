import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import type { SolicitacaoRow } from '@/lib/database.types'
import { formatCnpj, formatDate, formatMonthKey } from '@/lib/format'
import {
  fetchRecentSolicitacoes,
  fetchSolicitacoesStats,
  getStatusMeta,
  type SolicitacoesStats,
} from '@/lib/solicitacoes'
import { isSupabaseConfigured } from '@/lib/supabase'

const emptyStats: SolicitacoesStats = {
  total: 0,
  aprovados: 0,
  emAnalise: 0,
  reprovados: 0,
  concluidos: 0,
  novos: 0,
  mensal: [],
}

export function DashboardPage() {
  const [stats, setStats] = useState<SolicitacoesStats | null>(null)
  const [recent, setRecent] = useState<SolicitacaoRow[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [nextStats, nextRecent] = await Promise.all([
        fetchSolicitacoesStats(),
        fetchRecentSolicitacoes(5),
      ])
      setStats(nextStats)
      setRecent(nextRecent)
      setError('')
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Não foi possível carregar os dados.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true

    Promise.all([fetchSolicitacoesStats(), fetchRecentSolicitacoes(5)])
      .then(([nextStats, nextRecent]) => {
        if (!active) return
        setStats(nextStats)
        setRecent(nextRecent)
        setError('')
      })
      .catch((loadError) => {
        if (!active) return
        setError(
          loadError instanceof Error ? loadError.message : 'Não foi possível carregar os dados.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function handleRefresh() {
    setLoading(true)
    void load()
  }

  const data = stats ?? emptyStats
  const pending = data.emAnalise + data.novos
  const maxMonthly = Math.max(1, ...data.mensal.map((month) => month.total))

  const statCards = [
    {
      label: 'Cadastros',
      value: data.total,
      icon: ClipboardList,
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Aprovados',
      value: data.aprovados,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Em análise',
      value: pending,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Reprovados',
      value: data.reprovados,
      icon: XCircle,
      tone: 'bg-red-50 text-red-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Visão geral</h2>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe os cadastros recebidos pela landing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={!isSupabaseConfigured || loading}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Atualizar
          </Button>
          <Link to="/admin/cadastros" className={buttonStyles({ size: 'md' })}>
            Ver cadastros
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Database className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Conecte o Supabase para ver os dados
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>,
                aplique as migrations e entre com o usuário admin para visualizar os cadastros.
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {isSupabaseConfigured && loading ? (
        <Card className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
          <Loader2 className="size-5 animate-spin" />
          Carregando dados...
        </Card>
      ) : null}

      {isSupabaseConfigured && !loading && error ? (
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Não foi possível carregar os dados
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

      {isSupabaseConfigured && !loading && !error ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => (
              <Card key={stat.label} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-slate-600">{stat.label}</p>
                    <p className="text-3xl font-semibold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                  <span
                    className={cn('flex size-10 items-center justify-center rounded-xl', stat.tone)}
                  >
                    <stat.icon className="size-5" />
                  </span>
                </div>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Cadastros por mês</h3>
                  <p className="mt-0.5 text-xs text-slate-500">Últimos 6 meses</p>
                </div>
                <span className="bg-brand-50 text-brand-700 rounded-full px-2.5 py-1 text-xs font-semibold">
                  {data.total} total
                </span>
              </div>

              <div className="mt-8 flex h-44 items-end gap-2 sm:gap-3">
                {data.mensal.map((month) => (
                  <div key={month.mes} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-slate-400">{month.total}</span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="bg-brand-100 hover:bg-brand-500 w-full rounded-t-lg transition-colors"
                        style={{ height: `${Math.round((month.total / maxMonthly) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{formatMonthKey(month.mes)}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Cadastros recentes</h3>
                  <p className="mt-0.5 text-xs text-slate-500">Últimos recebidos</p>
                </div>
                <Link
                  to="/admin/cadastros"
                  className="text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 text-xs font-semibold"
                >
                  Ver todos
                </Link>
              </div>

              {recent.length > 0 ? (
                recent.map((row) => {
                  const meta = getStatusMeta(row.status)

                  return (
                    <Link
                      key={row.id}
                      to="/admin/cadastros"
                      className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 last:border-0 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {row.nome_fantasia || row.razao_social || 'Estabelecimento'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatCnpj(row.cnpj)} · {formatDate(row.created_at)}
                        </p>
                      </div>
                      <Badge tone={meta.tone} className="shrink-0">
                        {meta.label}
                      </Badge>
                    </Link>
                  )
                })
              ) : (
                <p className="px-5 py-8 text-sm text-slate-500">Nenhum cadastro recebido ainda.</p>
              )}
            </Card>
          </div>
        </>
      ) : null}
    </div>
  )
}
