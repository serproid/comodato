import { useState, type FormEvent } from 'react'
import { AppDownloadCard } from '@/components/admin/AppDownloadCard'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { cn } from '@/lib/cn'

export function SettingsPage() {
  const [notifications, setNotifications] = useState(true)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Configurações</h2>
        <p className="mt-1 text-sm text-slate-600">
          Dados da empresa, aplicativo e preferências de notificação.
        </p>
      </div>

      <AppDownloadCard />

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-900">Dados da empresa</h3>
          <p className="mt-1 text-xs text-slate-500">
            Essas informações aparecem nos contratos gerados.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nome da empresa" defaultValue="Comodato Demonstração LTDA" />
            </div>
            <Field label="CNPJ" defaultValue="00.000.000/0001-00" />
            <Field label="Telefone" defaultValue="(11) 90000-0000" />
            <div className="sm:col-span-2">
              <Field label="E-mail de contato" type="email" defaultValue="contato@exemplo.com" />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button type="submit">Salvar alterações</Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-900">Notificações</h3>
          <p className="mt-1 text-xs text-slate-500">
            Escolha quais alertas a equipe deve receber.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">Alertas de vencimento</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Avisar 30 dias antes da devolução prevista.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifications}
                onClick={() => setNotifications((current) => !current)}
                className={cn(
                  'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                  notifications ? 'bg-brand-600' : 'bg-slate-300',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform',
                    notifications ? 'translate-x-5' : 'translate-x-0',
                  )}
                />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
              Os envios automáticos serão disparados pela API quando o módulo de notificações
              estiver conectado.
            </div>
          </div>
        </Card>
      </form>
    </div>
  )
}
