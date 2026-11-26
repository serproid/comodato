import { Plus } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const contracts = [
  {
    id: '#2041',
    client: 'Transportes Almeida',
    equipment: 'Notebook Dell Latitude',
    start: '12/03/2026',
    due: '12/03/2027',
    status: 'Ativo',
    tone: 'success',
  },
  {
    id: '#2040',
    client: 'Mercado Bom Preço',
    equipment: 'Impressora térmica',
    start: '02/01/2026',
    due: '02/01/2027',
    status: 'Ativo',
    tone: 'success',
  },
  {
    id: '#2039',
    client: 'Clínica Vida',
    equipment: 'Monitor de sinais vitais',
    start: '28/12/2025',
    due: '28/12/2026',
    status: 'A vencer',
    tone: 'warning',
  },
  {
    id: '#2038',
    client: 'Construtora Horizonte',
    equipment: 'Gerador portátil',
    start: '10/11/2025',
    due: '10/11/2026',
    status: 'Atrasado',
    tone: 'danger',
  },
  {
    id: '#2037',
    client: 'Padaria Central',
    equipment: 'Balança digital',
    start: '05/09/2025',
    due: '05/09/2026',
    status: 'Encerrado',
    tone: 'neutral',
  },
  {
    id: '#2036',
    client: 'Auto Peças Silva',
    equipment: 'Scanner automotivo',
    start: '18/07/2026',
    due: '18/07/2027',
    status: 'Ativo',
    tone: 'success',
  },
] as const

const toneMap: Record<string, BadgeTone> = {
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  neutral: 'neutral',
}

export function ContractsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Contratos</h2>
          <p className="mt-1 text-sm text-slate-600">
            Todos os contratos de comodato, ativos e encerrados.
          </p>
        </div>
        <Button>
          <Plus className="size-4" />
          Novo contrato
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="nice-scroll overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Contrato</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Equipamento</th>
                <th className="px-5 py-3 font-medium">Início</th>
                <th className="px-5 py-3 font-medium">Devolução</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-900">{contract.id}</td>
                  <td className="px-5 py-3.5 text-slate-700">{contract.client}</td>
                  <td className="px-5 py-3.5 text-slate-700">{contract.equipment}</td>
                  <td className="px-5 py-3.5 text-slate-700">{contract.start}</td>
                  <td className="px-5 py-3.5 text-slate-700">{contract.due}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={toneMap[contract.tone]}>{contract.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
