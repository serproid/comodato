import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const clients = [
  {
    name: 'Transportes Almeida',
    document: '12.345.678/0001-90',
    email: 'financeiro@almeida.com.br',
    phone: '(11) 98888-1001',
    contracts: 8,
  },
  {
    name: 'Mercado Bom Preço',
    document: '98.765.432/0001-10',
    email: 'compras@bompreco.com.br',
    phone: '(11) 97777-2002',
    contracts: 3,
  },
  {
    name: 'Clínica Vida',
    document: '45.678.912/0001-34',
    email: 'admin@clinicavida.com.br',
    phone: '(21) 96666-3003',
    contracts: 5,
  },
  {
    name: 'Construtora Horizonte',
    document: '33.222.111/0001-55',
    email: 'obras@horizonte.com.br',
    phone: '(31) 95555-4004',
    contracts: 12,
  },
  {
    name: 'Padaria Central',
    document: '77.888.999/0001-22',
    email: 'contato@padariacentral.com.br',
    phone: '(41) 94444-5005',
    contracts: 1,
  },
]

export function ClientsPage() {
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = normalizedQuery
    ? clients.filter((client) =>
        [client.name, client.email, client.document].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        ),
      )
    : clients

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Clientes</h2>
          <p className="mt-1 text-sm text-slate-600">
            Cadastro dos clientes e contratos vinculados a cada um.
          </p>
        </div>
        <Button>
          <Plus className="size-4" />
          Novo cliente
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome, e-mail ou documento"
              className="focus:border-brand-500 focus:ring-brand-500/15 h-11 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="nice-scroll overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Documento</th>
                <th className="px-5 py-3 font-medium">Contato</th>
                <th className="px-5 py-3 font-medium">Contratos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((client) => (
                <tr key={client.document} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{client.name}</p>
                    <p className="text-xs text-slate-500">{client.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{client.document}</td>
                  <td className="px-5 py-3.5 text-slate-700">{client.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {client.contracts}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            Nenhum cliente encontrado para “{query}”.
          </p>
        ) : null}
      </Card>
    </div>
  )
}
