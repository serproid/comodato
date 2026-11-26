import { CheckCircle2, Loader2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { SolicitacaoRow } from '@/lib/database.types'
import { formatCep, formatCnpj, formatDateTime, formatPhone } from '@/lib/format'
import {
  getStatusMeta,
  statusActionOrder,
  updateSolicitacaoStatus,
  type SolicitacaoStatus,
} from '@/lib/solicitacoes'

type RegistrationDetailsModalProps = {
  registration: SolicitacaoRow
  onClose: () => void
  onUpdated: (registration: SolicitacaoRow) => void
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] font-bold tracking-[0.08em] text-slate-500 uppercase">{title}</h3>
      <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function DetailItem({
  label,
  value,
  wide = false,
}: {
  label: string
  value?: string | null
  wide?: boolean
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-medium break-words text-slate-900">
        {value?.trim() ? value : '—'}
      </p>
    </div>
  )
}

export function RegistrationDetailsModal({
  registration,
  onClose,
  onUpdated,
}: RegistrationDetailsModalProps) {
  const [savingStatus, setSavingStatus] = useState<SolicitacaoStatus | null>(null)
  const [statusError, setStatusError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [registration.id])

  async function handleStatusChange(status: SolicitacaoStatus) {
    if (savingStatus || status === registration.status) return

    setSavingStatus(status)
    setStatusError('')
    setStatusMessage('')

    try {
      const updated = await updateSolicitacaoStatus(registration.id, status)
      onUpdated(updated)
      setStatusMessage('Status atualizado com sucesso.')
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : 'Não foi possível atualizar o status.',
      )
    } finally {
      setSavingStatus(null)
    }
  }

  const meta = getStatusMeta(registration.status)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1d0915]/70 backdrop-blur-[5px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={scrollRef}
        className="nice-scroll max-h-[96dvh] w-full max-w-[760px] overflow-y-auto rounded-t-[22px] bg-white shadow-[0_20px_90px_rgba(0,0,0,0.32)] sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-5 sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="registration-title"
                className="min-w-0 truncate text-lg font-semibold text-slate-900 sm:text-xl"
              >
                {registration.nome_fantasia || registration.razao_social || 'Estabelecimento'}
              </h2>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {formatCnpj(registration.cnpj)} · Protocolo {registration.protocolo}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do cadastro"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 sm:size-9"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-bold tracking-[0.08em] text-slate-500 uppercase">
              Status do cadastro
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {statusActionOrder.map((status) => {
                const statusInfo = getStatusMeta(status)
                const active = status === registration.status
                const saving = savingStatus === status

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => void handleStatusChange(status)}
                    disabled={Boolean(savingStatus) || active}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors disabled:cursor-not-allowed',
                      active
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100',
                    )}
                  >
                    {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                    {statusInfo.label}
                  </button>
                )
              })}
            </div>

            {statusMessage ? (
              <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="size-4" />
                {statusMessage}
              </p>
            ) : null}

            {statusError ? (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {statusError}
              </p>
            ) : null}
          </div>

          <DetailSection title="Estabelecimento">
            <DetailItem label="Nome fantasia" value={registration.nome_fantasia} />
            <DetailItem label="Razão social" value={registration.razao_social} />
            <DetailItem label="CNPJ" value={formatCnpj(registration.cnpj)} />
            <DetailItem label="Situação cadastral" value={registration.situacao_cadastral} />
            <DetailItem label="Protocolo" value={registration.protocolo} />
            <DetailItem label="Cadastro em" value={formatDateTime(registration.created_at)} />
          </DetailSection>

          <DetailSection title="Endereço">
            <DetailItem label="CEP" value={formatCep(registration.cep)} />
            <DetailItem label="Rua / Avenida" value={registration.endereco} />
            <DetailItem label="Número" value={registration.numero} />
            <DetailItem label="Complemento" value={registration.complemento} />
            <DetailItem label="Bairro" value={registration.bairro} />
            <DetailItem label="Cidade" value={registration.cidade} />
            <DetailItem label="Estado (UF)" value={registration.estado} />
          </DetailSection>

          <DetailSection title="Contato">
            <DetailItem label="E-mail" value={registration.email} />
            <DetailItem label="Celular / WhatsApp" value={formatPhone(registration.whatsapp)} />
            <DetailItem label="Telefone" value={formatPhone(registration.telefone)} />
          </DetailSection>

          <DetailSection title="Perfil comercial">
            <DetailItem label="Aberto para" value={registration.tipo_atendimento} />
            <DetailItem label="Faturamento" value={registration.faixa_faturamento} />
            <DetailItem label="Horário" value={registration.horario_funcionamento} />
            <DetailItem
              label="Restrição de entrega"
              value={registration.restricao_entrega ? 'Sim' : 'Não'}
            />
            <DetailItem
              label="Equipamentos selecionados"
              value={
                registration.equipamentos_selecionados?.length
                  ? registration.equipamentos_selecionados.join(' + ')
                  : registration.equipamento_interesse
              }
            />
            <DetailItem label="Observações" value={registration.observacoes} wide />
          </DetailSection>

          <DetailSection title="Privacidade e registro">
            <DetailItem
              label="Aceite de contato"
              value={registration.aceite_privacidade ? 'Sim' : 'Não'}
            />
            <DetailItem label="Origem" value={registration.origem} />
            <DetailItem label="Atualizado em" value={formatDateTime(registration.updated_at)} />
          </DetailSection>
        </div>
      </div>
    </div>
  )
}
