import { ArrowUpRight, CalendarClock, FileText, PackageCheck, Users } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const stats = [
  {
    label: 'Contratos ativos',
    value: '128',
    change: '+12 este mês',
    icon: FileText,
    tone: 'brand' as const,
  },
  {
    label: 'Clientes',
    value: '86',
    change: '+4 este mês',
    icon: Users,
    tone: 'success' as const,
  },
  {
    label: 'Devoluções em 30 dias',
    value: '17',
    change: '5 em atraso',
    icon: CalendarClock,
    tone: 'warning' as const,
  },
  {
    label: 'Equipamentos em comodato',
    value: '243',
    change: '94% ocupados',
    icon: PackageCheck,
    tone: 'neutral' as const,
  },
]

const recentContracts = [
  {
    id: '#2041',
    client: 'Transportes Almeida',
    equipment: 'Notebook Dell Latitude',
    due: '12/03/2027',
    status: 'Ativo',
    tone: 'success' as const,
  },
  {
    id: '#2040',
    client: 'Mercado Bom Preço',
    equipment: 'Impressora térmica',
    due: '02/01/2027',
    status: 'Ativo',
    tone: 'success' as const,
  },
  {
    id: '#2039',
    client: 'Clínica Vida',
    equipment: 'Monitor de sinais vitais',
    due: '28/12/2026',
    status: 'A vencer',
    tone: 'warning' as const,
  },
  {
    id: '#2038',
    client: 'Construtora Horizonte',
    equipment: 'Gerador portátil',
    due: '10/11/2026',
    status: 'Atrasado',
    tone: 'danger' as const,
  },
  {
    id: '#2037',
    client: 'Padaria Central',
    equipment: 'Balança digital',
    due: '05/09/2026',
    status: 'Encerrado',
    tone: 'neutral' as const,
  },
]

const monthlyBars = [
  { month: 'Jul', height: 42 },
  { month: 'Ago', height: 58 },
  { month: 'Set', height: 50 },
  { month: 'Out', height: 72 },
  { month: 'Nov', height: 88 },
  { month: 'Dez', height: 64 },
]

const avatarTones: Record<string, BadgeTone> = {
  brand: 'brand',
  success: 'success',
  warning: 'warning',
  neutral: 'neutral',
}

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Visão geral</h2>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe os principais números da sua operação de comodato.
          </p>
        </div>
        <Button>
          <FileText className="size-4" />
          Novo contrato
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm text-slate-600">{stat.label}</p>
                <p className="text-3xl font-semibold tracking-tight text-slate-900">{stat.value}</p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <stat.icon className="size-5" />
              </span>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">{stat.change}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Contratos recentes</h3>
              <p className="mt-0.5 text-xs text-slate-500">Últimas movimentações da operação</p>
            </div>
            <button
              type="button"
              className="text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 text-xs font-semibold"
            >
              Ver todos
              <ArrowUpRight className="size-3.5" />
            </button>
          </div>

          <div className="nice-scroll overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-medium">Contrato</th>
                  <th className="px-5 py-3 font-medium">Cliente</th>
                  <th className="px-5 py-3 font-medium">Devolução</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentContracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{contract.id}</p>
                      <p className="text-xs text-slate-500">{contract.equipment}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{contract.client}</td>
                    <td className="px-5 py-3.5 text-slate-700">{contract.due}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={avatarTones[contract.tone]}>{contract.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Novos contratos</h3>
              <p className="mt-0.5 text-xs text-slate-500">Últimos 6 meses</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              +18%
            </span>
          </div>

          <div className="mt-8 flex h-44 items-end gap-3">
            {monthlyBars.map((bar) => (
              <div key={bar.month} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="bg-brand-100 hover:bg-brand-500 w-full rounded-t-lg transition-colors"
                    style={{ height: `${bar.height}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500">{bar.month}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Ticket médio por contrato</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">R$ 1.480,00</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
