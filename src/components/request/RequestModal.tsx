import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Cloud,
  Download,
  Loader2,
  Smartphone,
  X,
} from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { equipments } from '@/content/equipments'
import { openingHours, operationTypes, revenueRanges } from '@/content/site'
import { cn } from '@/lib/cn'
import { lookupCnpj, type CnpjCompany } from '@/lib/cnpj'
import { appConfig } from '@/lib/config'
import { submitEquipmentRequest, type EquipmentRequest } from '@/lib/requests'

const stepTitles = ['Identificação', 'Dados do estabelecimento', 'Perfil comercial'] as const

const processingSteps = [
  'Preparando o cadastro',
  'Analisando os dados',
  'Verificando as informações',
  'Finalizando o cadastro',
] as const

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const emptyForm: EquipmentRequest = {
  cnpj: '',
  cep: '',
  business: '',
  razaoSocial: '',
  situacaoCadastral: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  uf: '',
  email: '',
  phone: '',
  operation: '',
  revenue: '',
  hours: [],
  restriction: '',
  equipment: '',
  notes: '',
  consent: false,
}

const digits = (value: string) => value.replace(/\D/g, '')

function maskCnpj(value: string) {
  return digits(value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2}\.\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{2}\.\d{3}\.\d{3})(\d)/, '$1/$2')
    .replace(/^(\d{2}\.\d{3}\.\d{3}\/\d{4})(\d)/, '$1-$2')
}

function maskCep(value: string) {
  return digits(value)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, '$1-$2')
}

function maskPhone(value: string) {
  const d = digits(value).slice(0, 11)
  if (d.length <= 10) {
    return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/^\((\d{2})\) (\d{4})(\d)/, '($1) $2-$3')
  }
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/^\((\d{2})\) (\d{5})(\d)/, '($1) $2-$3')
}

function validCnpj(value: string) {
  const cnpj = digits(value)
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false

  for (let position = 12; position < 14; position++) {
    let sum = 0
    let weight = position === 12 ? 5 : 6
    for (let index = 0; index < position; index++) {
      sum += Number(cnpj[index]) * weight
      weight = weight === 2 ? 9 : weight - 1
    }
    const digit = sum % 11 < 2 ? 0 : 11 - (sum % 11)
    if (digit !== Number(cnpj[position])) return false
  }

  return true
}

const inputClass =
  'h-[47px] w-full rounded-[10px] border border-slate-300 bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15 focus:outline-none'

const selectClass = cn(inputClass, 'appearance-none')

type CnpjLookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; company: CnpjCompany }
  | { status: 'error'; message: string }

function TextField({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  return (
    <label className="text-ink flex flex-col gap-1.5 text-[13px] font-bold">
      {label}
      <input className={inputClass} {...props} />
      {hint ? <span className="text-muted text-[11px] font-normal">{hint}</span> : null}
    </label>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
}) {
  return (
    <label className="text-ink flex flex-col gap-1.5 text-[13px] font-bold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClass}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export function RequestModal({
  initialEquipment,
  onClose,
}: {
  initialEquipment?: string
  onClose: () => void
}) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<EquipmentRequest>(() => ({
    ...emptyForm,
    equipment: initialEquipment ?? '',
  }))
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [protocol, setProtocol] = useState<string | null>(null)
  const [cnpjLookup, setCnpjLookup] = useState<CnpjLookupState>({ status: 'idle' })
  const [humanVerified, setHumanVerified] = useState(false)
  const [processingStep, setProcessingStep] = useState(0)
  const lookupAbortRef = useRef<AbortController | null>(null)
  const lastLookupRef = useRef('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const processRunRef = useRef(0)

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
    return () => {
      lookupAbortRef.current?.abort()
      processRunRef.current += 1
    }
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [step, protocol, sending])

  const update = <Key extends keyof EquipmentRequest>(key: Key, value: EquipmentRequest[Key]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const toggleHour = (hour: string) => {
    setForm((current) => ({
      ...current,
      hours: current.hours.includes(hour)
        ? current.hours.filter((item) => item !== hour)
        : [...current.hours, hour],
    }))
  }

  async function runCnpjLookup(normalized: string) {
    if (lastLookupRef.current === normalized) return

    lastLookupRef.current = normalized
    lookupAbortRef.current?.abort()

    const controller = new AbortController()
    lookupAbortRef.current = controller
    setCnpjLookup({ status: 'loading' })

    try {
      const company = await lookupCnpj(normalized, controller.signal)
      if (controller.signal.aborted) return

      setForm((current) => ({
        ...current,
        business: company.nomeFantasia || company.razaoSocial || current.business,
        razaoSocial: company.razaoSocial || current.razaoSocial,
        situacaoCadastral: company.situacao || current.situacaoCadastral,
        cep: company.cep ? maskCep(company.cep) : current.cep,
        street: company.street || current.street,
        number: company.number || current.number,
        complement: company.complement || current.complement,
        district: company.district || current.district,
        city: company.city || current.city,
        uf: company.uf || current.uf,
        email: company.email || current.email,
        phone: company.phone ? maskPhone(company.phone) : current.phone,
      }))

      setCnpjLookup({ status: 'success', company })
    } catch (lookupError) {
      if (controller.signal.aborted) return

      setCnpjLookup({
        status: 'error',
        message:
          lookupError instanceof Error ? lookupError.message : 'Não foi possível consultar o CNPJ.',
      })
    }
  }

  function handleCnpjChange(value: string) {
    const masked = maskCnpj(value)
    update('cnpj', masked)

    const normalized = digits(masked)

    if (normalized.length < 14) {
      lookupAbortRef.current?.abort()
      lastLookupRef.current = ''
      if (cnpjLookup.status !== 'idle') setCnpjLookup({ status: 'idle' })
      return
    }

    if (!validCnpj(normalized)) {
      lookupAbortRef.current?.abort()
      lastLookupRef.current = ''
      if (cnpjLookup.status !== 'idle') setCnpjLookup({ status: 'idle' })
      return
    }

    void runCnpjLookup(normalized)
  }

  function handleCnpjBlur() {
    const normalized = digits(form.cnpj)
    if (normalized.length !== 14 || !validCnpj(normalized)) return
    if (cnpjLookup.status === 'loading') return

    if (cnpjLookup.status === 'error') lastLookupRef.current = ''
    void runCnpjLookup(normalized)
  }

  function validate(currentStep: number) {
    if (currentStep === 1) {
      if (!validCnpj(form.cnpj)) return 'Informe um CNPJ com dígitos verificadores válidos.'
      if (digits(form.cep).length !== 8) return 'Informe um CEP de 8 dígitos.'
      if (!form.business.trim()) return 'Informe o nome do estabelecimento.'
    }

    if (currentStep === 2) {
      const required = [
        form.street,
        form.number,
        form.district,
        form.city,
        form.uf,
        form.email,
        form.phone,
        form.operation,
      ]
      if (required.some((value) => !value.trim())) {
        return 'Preencha os campos obrigatórios do estabelecimento.'
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return 'Informe um e-mail válido.'
      if (digits(form.phone).length < 10) return 'Informe um telefone válido com DDD.'
    }

    if (currentStep === 3) {
      if (!form.revenue || !form.restriction || !form.equipment || form.hours.length === 0) {
        return 'Preencha faturamento, horários, restrição e equipamento.'
      }
      if (!form.consent) return 'É necessário autorizar o contato sobre a solicitação.'
      if (!humanVerified) return 'Conclua a verificação de segurança antes de enviar.'
    }

    return ''
  }

  async function handleNext() {
    if (sending) return

    const message = validate(step)
    if (message) {
      setError(message)
      return
    }

    setError('')

    if (step < 3) {
      setStep((current) => current + 1)
      return
    }

    const runId = processRunRef.current + 1
    processRunRef.current = runId
    setSending(true)
    setProcessingStep(0)

    try {
      const sequence = (async () => {
        for (let index = 0; index < processingSteps.length; index++) {
          if (processRunRef.current !== runId) return
          setProcessingStep(index)
          await delay(index === processingSteps.length - 1 ? 650 : 800)
        }
      })()

      const [result] = await Promise.all([submitEquipmentRequest(form), sequence])
      if (processRunRef.current !== runId) return
      setProtocol(result.protocol)
    } catch (submitError) {
      if (processRunRef.current === runId) {
        console.error('[solicitacao] falha ao enviar', submitError)
        setError('Não foi possível enviar a solicitação. Tente novamente.')
      }
    } finally {
      if (processRunRef.current === runId) setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void handleNext()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1d0915]/70 backdrop-blur-[5px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={scrollRef}
        className="max-h-[96dvh] w-full max-w-[850px] overflow-y-auto rounded-t-[22px] bg-white shadow-[0_20px_90px_rgba(0,0,0,0.32)] sm:rounded-3xl"
      >
        {protocol ? (
          <div className="relative flex flex-col items-center bg-emerald-600 px-6 py-14 text-center text-white sm:py-16">
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
            >
              <X className="size-5" />
            </button>
            <span className="flex size-20 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
              <Check className="size-10" />
            </span>
            <h2 id="request-title" className="mt-6 text-3xl font-bold sm:text-4xl">
              Cadastro aprovado
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-50 sm:text-base">
              Recebemos as informações do seu estabelecimento. Nossa equipe comercial dará sequência
              ao atendimento.
            </p>
            <div className="mt-7 w-full max-w-sm rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/20">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-emerald-100 uppercase">
                Protocolo
              </p>
              <p className="mt-1 text-2xl font-bold">{protocol}</p>
            </div>

            <div className="mt-5 w-full max-w-sm rounded-2xl bg-white/10 p-4 text-left ring-1 ring-white/20">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Smartphone className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">Baixe o aplicativo oficial</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-50">
                    {appConfig.app.description}
                  </p>
                </div>
              </div>

              {appConfig.app.downloadUrl ? (
                <a
                  href={appConfig.app.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  Baixar o aplicativo oficial
                  <Download className="size-4" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-4 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-white/60 text-sm font-bold text-emerald-800/70"
                >
                  Baixar o aplicativo oficial
                  <Download className="size-4" />
                </button>
              )}

              {!appConfig.app.downloadUrl ? (
                <p className="mt-2 text-center text-[11px] text-emerald-100">
                  Disponível em breve na loja oficial.
                </p>
              ) : null}
            </div>

            <p className="mt-4 text-xs text-emerald-100">
              Guarde o protocolo para acompanhar sua solicitação.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 text-xs font-semibold text-emerald-100 underline underline-offset-2 hover:text-white"
            >
              Concluir
            </button>
          </div>
        ) : (
          <>
            <div className="bg-brand-600 flex items-center justify-between gap-4 px-5 py-4 text-white sm:px-7 sm:py-5">
              <h2 id="request-title" className="text-[22px] font-bold sm:text-[26px]">
                Cadastro do estabelecimento
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar cadastro"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {sending ? (
                <div
                  className="flex min-h-[440px] flex-col items-center justify-center py-8 text-center"
                  role="status"
                  aria-live="polite"
                >
                  <span className="bg-brand-50 text-brand-600 flex size-16 items-center justify-center rounded-full">
                    <Loader2 className="size-8 animate-spin" />
                  </span>
                  <h3 className="text-ink mt-6 text-2xl font-semibold">Finalizando cadastro</h3>
                  <p className="text-muted mt-2 max-w-sm text-sm leading-relaxed">
                    Estamos preparando e verificando as informações do seu estabelecimento.
                  </p>

                  <ul className="mt-8 w-full max-w-sm space-y-2.5 text-left">
                    {processingSteps.map((label, index) => {
                      const done = index < processingStep
                      const active = index === processingStep

                      return (
                        <li
                          key={label}
                          className={cn(
                            'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm',
                            done
                              ? 'text-ink border-emerald-200 bg-emerald-50'
                              : active
                                ? 'text-ink border-brand-200 bg-brand-50'
                                : 'text-muted border-slate-200',
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                          ) : active ? (
                            <Loader2 className="text-brand-600 size-5 shrink-0 animate-spin" />
                          ) : (
                            <span className="size-5 shrink-0 rounded-full border-2 border-slate-300" />
                          )}
                          <span className="font-medium">{label}</span>
                          {done ? (
                            <span className="ml-auto text-[11px] font-bold text-emerald-700">
                              OK
                            </span>
                          ) : null}
                        </li>
                      )
                    })}
                  </ul>

                  <p className="text-muted mt-6 text-xs">Não feche esta janela.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <p className="text-ink text-sm font-bold">
                    Etapa {step} de 3 — {stepTitles[step - 1]}
                  </p>

                  <div className="my-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="bg-brand-600 h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${(step * 100) / 3}%` }}
                    />
                  </div>

                  {step === 1 ? (
                    <div className="modal-slide-enter space-y-4">
                      <p className="bg-info-50 text-info-700 rounded-[9px] p-4 text-[13px] leading-relaxed">
                        Digite o CNPJ do estabelecimento. Vamos consultar os dados públicos para
                        preencher nome, endereço e contato automaticamente. Confira as informações
                        antes de continuar.
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                          label="CNPJ"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="00.000.000/0000-00"
                          value={form.cnpj}
                          onChange={(event) => handleCnpjChange(event.target.value)}
                          onBlur={handleCnpjBlur}
                        />
                        <TextField
                          label="CEP"
                          inputMode="numeric"
                          placeholder="00000-000"
                          value={form.cep}
                          onChange={(event) => update('cep', maskCep(event.target.value))}
                        />
                        <div className="sm:col-span-2">
                          <TextField
                            label="Nome do estabelecimento"
                            placeholder="Nome fantasia"
                            value={form.business}
                            onChange={(event) => update('business', event.target.value)}
                          />
                        </div>
                      </div>

                      {cnpjLookup.status === 'loading' ? (
                        <div className="text-muted flex items-center gap-2.5 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-[13px]">
                          <Loader2 className="text-brand-600 size-4 animate-spin" />
                          Consultando CNPJ na base pública...
                        </div>
                      ) : null}

                      {cnpjLookup.status === 'success' ? (
                        <div
                          className={cn(
                            'space-y-2 rounded-[10px] border px-4 py-3',
                            cnpjLookup.company.ativa
                              ? 'border-emerald-200 bg-emerald-50/70'
                              : 'border-amber-200 bg-amber-50/70',
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase',
                                cnpjLookup.company.ativa
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-900',
                              )}
                            >
                              {cnpjLookup.company.ativa ? (
                                <CheckCircle2 className="size-3.5" />
                              ) : (
                                <AlertCircle className="size-3.5" />
                              )}
                              {cnpjLookup.company.situacao || 'Situação não informada'}
                            </span>
                            <span className="text-ink min-w-0 truncate text-[13px] font-bold">
                              {cnpjLookup.company.razaoSocial}
                            </span>
                          </div>
                          <p className="text-muted text-[11px] leading-relaxed">
                            Dados preenchidos automaticamente com base no CNPJ. Confira e ajuste se
                            necessário.
                          </p>
                        </div>
                      ) : null}

                      {cnpjLookup.status === 'error' ? (
                        <div className="flex items-start gap-2.5 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          <span>{cnpjLookup.message} Preencha os campos manualmente.</span>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="modal-slide-enter space-y-4">
                      <p className="bg-info-50 text-info-700 flex items-start gap-2 rounded-[9px] p-4 text-[13px] leading-relaxed">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                        <span>
                          O endereço informado deve corresponder ao endereço cadastral do
                          estabelecimento. A conferência documental será feita pela equipe.
                        </span>
                      </p>

                      {cnpjLookup.status === 'success' ? (
                        <div
                          className={cn(
                            'flex items-start gap-2.5 rounded-[10px] border px-4 py-3 text-[12px] leading-relaxed',
                            cnpjLookup.company.ativa
                              ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                              : 'border-amber-200 bg-amber-50/60 text-amber-900',
                          )}
                        >
                          {cnpjLookup.company.ativa ? (
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                          ) : (
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          )}
                          <span>
                            Buscamos os dados do CNPJ e preenchemos os campos disponíveis
                            {cnpjLookup.company.razaoSocial ? (
                              <>
                                {' '}
                                para{' '}
                                <strong className="font-bold">
                                  {cnpjLookup.company.razaoSocial}
                                </strong>
                              </>
                            ) : null}
                            . Edite qualquer informação se necessário.
                          </span>
                        </div>
                      ) : null}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <TextField
                            label="Rua / Avenida"
                            value={form.street}
                            onChange={(event) => update('street', event.target.value)}
                          />
                        </div>
                        <TextField
                          label="Número"
                          value={form.number}
                          onChange={(event) => update('number', event.target.value)}
                        />
                        <TextField
                          label="Complemento"
                          value={form.complement}
                          onChange={(event) => update('complement', event.target.value)}
                        />
                        <TextField
                          label="Bairro"
                          value={form.district}
                          onChange={(event) => update('district', event.target.value)}
                        />
                        <TextField
                          label="Cidade"
                          value={form.city}
                          onChange={(event) => update('city', event.target.value)}
                        />
                        <TextField
                          label="Estado (UF)"
                          maxLength={2}
                          value={form.uf}
                          onChange={(event) => update('uf', event.target.value.toUpperCase())}
                        />
                        <TextField
                          label="E-mail"
                          type="email"
                          value={form.email}
                          onChange={(event) => update('email', event.target.value)}
                        />
                        <TextField
                          label="Celular / WhatsApp"
                          inputMode="tel"
                          placeholder="(00) 00000-0000"
                          value={form.phone}
                          onChange={(event) => update('phone', maskPhone(event.target.value))}
                        />
                        <div className="sm:col-span-2">
                          <SelectField
                            label="Seu estabelecimento está aberto para?"
                            value={form.operation}
                            onChange={(value) => update('operation', value)}
                            options={operationTypes}
                            placeholder="Selecione"
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="modal-slide-enter space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <SelectField
                            label="Faturamento bruto médio mensal"
                            value={form.revenue}
                            onChange={(value) => update('revenue', value)}
                            options={revenueRanges}
                            placeholder="Selecione a faixa"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <p className="text-ink mb-1.5 text-[13px] font-bold">
                            Horário(s) de funcionamento
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {openingHours.map((hour) => {
                              const checked = form.hours.includes(hour)
                              return (
                                <label
                                  key={hour}
                                  className={cn(
                                    'flex cursor-pointer items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-[13px] transition-colors',
                                    checked
                                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                                      : 'text-ink border-slate-300 hover:bg-slate-50',
                                  )}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleHour(hour)}
                                    className="accent-brand-600"
                                  />
                                  {hour}
                                </label>
                              )
                            })}
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <SelectField
                            label="Restrição para entregas segunda ou sábado?"
                            value={form.restriction}
                            onChange={(value) => update('restriction', value)}
                            options={['Sim', 'Não']}
                            placeholder="Selecione"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <SelectField
                            label="Equipamento de interesse"
                            value={form.equipment}
                            onChange={(value) => update('equipment', value)}
                            options={equipments.map((equipment) => equipment.name)}
                            placeholder="Selecione"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <TextField
                            label="Observações"
                            placeholder="Conte mais sobre seu comércio (opcional)"
                            value={form.notes}
                            onChange={(event) => update('notes', event.target.value)}
                          />
                        </div>

                        <label className="text-muted flex items-start gap-2.5 text-[13px] leading-relaxed sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={form.consent}
                            onChange={(event) => update('consent', event.target.checked)}
                            className="accent-brand-600 mt-0.5"
                          />
                          Autorizo o uso dos dados informados para contato sobre esta solicitação
                          comercial.
                        </label>

                        <div className="sm:col-span-2">
                          {/* Widget visual inspirado no Turnstile; trocar pelo widget real quando houver site key. */}
                          <label className="flex w-full max-w-[310px] cursor-pointer items-center gap-3 rounded-[4px] border border-slate-300 bg-[#fafafa] px-3.5 py-3 shadow-sm">
                            <input
                              type="checkbox"
                              checked={humanVerified}
                              onChange={(event) => setHumanVerified(event.target.checked)}
                              className="accent-brand-600 size-5 shrink-0 cursor-pointer"
                            />
                            <span className="text-ink text-[13px] font-medium">
                              Confirme que é humano
                            </span>
                            <span className="ml-auto flex flex-col items-center">
                              <Cloud
                                className="size-5 text-[#f6821f]"
                                fill="currentColor"
                                strokeWidth={0}
                              />
                              <span className="mt-1 text-[7px] font-bold tracking-[0.03em] text-slate-600">
                                CLOUDFLARE
                              </span>
                              <span className="mt-0.5 text-[7px] text-slate-500">
                                Privacidade • Ajuda
                              </span>
                            </span>
                          </label>
                          <p className="text-muted mt-2 text-xs">
                            Conclua a verificação de segurança antes de enviar.
                          </p>
                        </div>
                      </div>

                      <p className="text-muted text-xs leading-relaxed">
                        Referência de avaliação: faturamento bruto em torno de R$ 30 mil/mês. Esse
                        valor não garante aprovação nem causa reprovação automática.
                      </p>
                    </div>
                  ) : null}

                  {error ? (
                    <p className="text-brand-700 mt-4 text-[13px] font-bold">{error}</p>
                  ) : null}

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep((current) => Math.max(1, current - 1))}
                      className={cn(
                        'text-ink h-[46px] rounded-full border border-slate-300 bg-white px-5 text-sm font-bold transition-colors hover:bg-slate-50',
                        step === 1 && 'invisible',
                      )}
                    >
                      ← Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="bg-brand-600 hover:bg-brand-700 h-[46px] rounded-full px-6 text-sm font-bold text-white transition-colors disabled:opacity-60"
                    >
                      {step === 3 ? (
                        <>
                          Criar cadastro
                          <Check className="size-4" />
                        </>
                      ) : (
                        'Continuar →'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
