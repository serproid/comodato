import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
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
import { Media } from '@/components/ui/Media'
import { fetchAppDownloadInfo, type AppDownloadInfo } from '@/lib/appDownload'
import { cn } from '@/lib/cn'
import { lookupCnpj, type CnpjCompany } from '@/lib/cnpj'
import { appConfig, whatsappUrl } from '@/lib/config'
import { findApprovedRegistration } from '@/lib/registration'
import { submitEquipmentRequest, type EquipmentRequest } from '@/lib/requests'

const stepTitles = [
  'Identificação',
  'Dados do estabelecimento',
  'Perfil comercial',
  'Comodato',
] as const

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
  equipments: [],
  notes: '',
  consent: false,
}

function getInitialEquipments(initialEquipment?: string) {
  if (!initialEquipment) return []

  const exact = equipments.find((item) => item.name === initialEquipment)
  return exact ? [exact.name] : []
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
  'h-[47px] w-full rounded-[10px] border border-slate-300 bg-white px-3.5 text-base text-ink placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15 focus:outline-none sm:text-sm'

const selectClass = cn(inputClass, 'appearance-none')

type CnpjLookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; company: CnpjCompany }
  | { status: 'error'; message: string }

type FieldErrors = Partial<Record<keyof EquipmentRequest, string>>

function TextField({
  label,
  hint,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: ReactNode
  error?: string
}) {
  return (
    <label
      className={cn(
        'flex flex-col gap-1.5 text-[13px] font-bold',
        error ? 'text-red-700' : 'text-ink',
      )}
    >
      {label}
      <input
        {...props}
        aria-invalid={error ? true : undefined}
        className={cn(
          inputClass,
          error && 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15',
          className,
        )}
      />
      {error ? (
        <span className="text-[11px] font-semibold text-red-600">{error}</span>
      ) : hint ? (
        <span className="text-muted text-[11px] font-normal">{hint}</span>
      ) : null}
    </label>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
  error?: string
}) {
  return (
    <label
      className={cn(
        'flex flex-col gap-1.5 text-[13px] font-bold',
        error ? 'text-red-700' : 'text-ink',
      )}
    >
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        className={cn(
          selectClass,
          error && 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15',
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <span className="text-[11px] font-semibold text-red-600">{error}</span> : null}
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
    equipments: getInitialEquipments(initialEquipment),
  }))
  const [error, setError] = useState('')
  const [submitFailed, setSubmitFailed] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ protocol: string; existing: boolean } | null>(null)
  const [cnpjLookup, setCnpjLookup] = useState<CnpjLookupState>({ status: 'idle' })
  const [processingStep, setProcessingStep] = useState(0)
  const [appDownload, setAppDownload] = useState<AppDownloadInfo | null>(null)
  const lookupAbortRef = useRef<AbortController | null>(null)
  const lastCnpjRef = useRef('')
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
  }, [step, result, sending])

  useEffect(() => {
    if (!result) return

    let active = true

    fetchAppDownloadInfo()
      .then((info) => {
        if (active) setAppDownload(info)
      })
      .catch((error) => {
        console.error('[cadastro] falha ao carregar o link do aplicativo', error)
        if (active) {
          setAppDownload({ available: false, href: null, fileName: null, source: null })
        }
      })

    return () => {
      active = false
    }
  }, [result])

  function clearFieldErrors(keys: (keyof EquipmentRequest)[]) {
    setFieldErrors((current) => {
      let changed = false
      const next = { ...current }

      for (const key of keys) {
        if (next[key]) {
          delete next[key]
          changed = true
        }
      }

      return changed ? next : current
    })
  }

  const update = <Key extends keyof EquipmentRequest>(key: Key, value: EquipmentRequest[Key]) => {
    setForm((current) => ({ ...current, [key]: value }))
    clearFieldErrors([key])
    if (error) setError('')
  }

  const toggleHour = (hour: string) => {
    setForm((current) => ({
      ...current,
      hours: current.hours.includes(hour)
        ? current.hours.filter((item) => item !== hour)
        : [...current.hours, hour],
    }))
    clearFieldErrors(['hours'])
    if (error) setError('')
  }

  const toggleEquipment = (name: string) => {
    setForm((current) => {
      if (current.equipments.includes(name)) {
        return {
          ...current,
          equipments: current.equipments.filter((item) => item !== name),
        }
      }

      if (current.equipments.length >= 2) return current

      return { ...current, equipments: [...current.equipments, name] }
    })
    clearFieldErrors(['equipments'])
    if (error) setError('')
  }

  async function runCnpjLookup(normalized: string) {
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

      const filledKeys: (keyof EquipmentRequest)[] = []
      if (company.nomeFantasia || company.razaoSocial) filledKeys.push('business')
      if (company.cep) filledKeys.push('cep')
      if (company.street) filledKeys.push('street')
      if (company.number) filledKeys.push('number')
      if (company.complement) filledKeys.push('complement')
      if (company.district) filledKeys.push('district')
      if (company.city) filledKeys.push('city')
      if (company.uf) filledKeys.push('uf')
      if (company.email) filledKeys.push('email')
      if (company.phone) filledKeys.push('phone')
      clearFieldErrors(filledKeys)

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

  async function checkAndLookup(normalized: string) {
    if (lastCnpjRef.current === normalized) return

    lastCnpjRef.current = normalized
    setCnpjLookup({ status: 'loading' })

    try {
      const existing = await findApprovedRegistration(normalized)

      if (existing) {
        setCnpjLookup({ status: 'idle' })
        setResult({ protocol: existing.protocol, existing: true })
        return
      }
    } catch (lookupError) {
      console.error('[cadastro] falha ao verificar cadastro existente', lookupError)
    }

    await runCnpjLookup(normalized)
  }

  function resetCnpjLookup() {
    lookupAbortRef.current?.abort()
    lastCnpjRef.current = ''
    if (cnpjLookup.status !== 'idle') setCnpjLookup({ status: 'idle' })
  }

  function handleCnpjChange(value: string) {
    const masked = maskCnpj(value)
    update('cnpj', masked)

    const normalized = digits(masked)

    if (normalized.length < 14 || !validCnpj(normalized)) {
      resetCnpjLookup()
      return
    }

    void checkAndLookup(normalized)
  }

  function handleCnpjBlur() {
    const normalized = digits(form.cnpj)
    if (normalized.length !== 14 || !validCnpj(normalized)) return
    if (cnpjLookup.status === 'loading') return

    if (cnpjLookup.status === 'error') lastCnpjRef.current = ''
    if (lastCnpjRef.current === normalized) return

    void checkAndLookup(normalized)
  }

  function validate(currentStep: number) {
    const errors: FieldErrors = {}

    if (currentStep === 1) {
      if (!validCnpj(form.cnpj)) errors.cnpj = 'Informe um CNPJ válido com 14 dígitos.'
      if (digits(form.cep).length !== 8) errors.cep = 'Informe um CEP com 8 dígitos.'
      if (!form.business.trim()) errors.business = 'Informe o nome do estabelecimento.'
    }

    if (currentStep === 2) {
      if (!form.street.trim()) errors.street = 'Informe a rua/avenida.'
      if (!form.number.trim()) errors.number = 'Informe o número.'
      if (!form.district.trim()) errors.district = 'Informe o bairro.'
      if (!form.city.trim()) errors.city = 'Informe a cidade.'
      if (!form.uf.trim()) errors.uf = 'Informe o estado (UF).'
      else if (form.uf.trim().length !== 2) errors.uf = 'Use a sigla com 2 letras.'
      if (!form.email.trim()) errors.email = 'Informe o e-mail.'
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
        errors.email = 'Informe um e-mail válido.'
      }
      if (!form.phone.trim()) errors.phone = 'Informe o celular/WhatsApp.'
      else if (digits(form.phone).length < 10) errors.phone = 'Informe um telefone com DDD.'
      if (!form.operation) errors.operation = 'Selecione uma opção.'
    }

    if (currentStep === 3) {
      if (!form.revenue) errors.revenue = 'Selecione a faixa de faturamento.'
      if (form.hours.length === 0) errors.hours = 'Selecione pelo menos um horário.'
      if (!form.restriction) errors.restriction = 'Selecione uma opção.'
      if (!form.consent) errors.consent = 'Marque o consentimento para continuar.'
    }

    if (currentStep === 4) {
      if (form.equipments.length === 0) {
        errors.equipments = 'Selecione pelo menos um equipamento.'
      }
    }

    const hasErrors = Object.keys(errors).length > 0

    return {
      errors,
      message: hasErrors
        ? currentStep === 4
          ? 'Selecione pelo menos um equipamento para finalizar.'
          : 'Preencha os campos destacados em vermelho para continuar.'
        : '',
    }
  }

  async function handleNext() {
    if (sending) return

    setSubmitFailed(false)

    const { errors, message } = validate(step)
    setFieldErrors(errors)

    if (message) {
      setError(message)

      window.setTimeout(() => {
        scrollRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 50)

      return
    }

    setError('')
    setFieldErrors({})

    if (step < 4) {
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

      const [submitted] = await Promise.all([submitEquipmentRequest(form), sequence])
      if (processRunRef.current !== runId) return
      setResult({ protocol: submitted.protocol, existing: submitted.existing })
    } catch (submitError) {
      if (processRunRef.current === runId) {
        console.error('[solicitacao] falha ao enviar', submitError)
        setSubmitFailed(true)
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
        className={cn(
          'nice-scroll max-h-[96dvh] w-full max-w-[850px] overflow-y-auto rounded-t-[22px] shadow-[0_20px_90px_rgba(0,0,0,0.32)] sm:rounded-3xl',
          result ? 'bg-emerald-600' : 'bg-white',
        )}
      >
        {result ? (
          <div className="relative flex flex-col items-center bg-emerald-600 px-6 py-14 text-center text-white sm:py-16">
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25 sm:size-9"
            >
              <X className="size-5" />
            </button>
            <span className="flex size-20 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
              <Check className="size-10" />
            </span>
            <h2 id="request-title" className="mt-6 text-3xl font-bold sm:text-4xl">
              {result.existing ? 'Cadastro já aprovado' : 'Cadastro aprovado'}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-50 sm:text-base">
              {result.existing
                ? 'Este CNPJ já possui um cadastro aprovado. Baixe o aplicativo oficial para acessar e fazer seus pedidos.'
                : 'Recebemos as informações do seu estabelecimento. Nossa equipe comercial dará sequência ao atendimento.'}
            </p>
            <div className="mt-7 w-full max-w-sm rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/20">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-emerald-100 uppercase">
                Protocolo
              </p>
              <p className="mt-1 text-2xl font-bold">{result.protocol}</p>
            </div>
            {!result.existing && form.equipments.length > 0 ? (
              <p className="mt-2 text-center text-xs text-emerald-100">
                Equipamento(s): {form.equipments.join(' + ')}
              </p>
            ) : null}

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

              {appDownload?.available && appDownload.href ? (
                <a
                  href={appDownload.href}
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

              {appDownload?.source === 'file' && appDownload.fileName ? (
                <p className="mt-2 truncate text-center text-[11px] text-emerald-100">
                  Arquivo: {appDownload.fileName}
                </p>
              ) : null}

              {appDownload && !appDownload.available ? (
                <p className="mt-2 text-center text-[11px] text-emerald-100">
                  Disponível em breve na loja oficial.
                </p>
              ) : null}

              <a
                href={whatsappUrl(
                  `Olá! Preciso de ajuda para baixar o aplicativo. Protocolo: ${result.protocol}`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 px-4 text-xs font-bold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="size-4 shrink-0" />
                Suporte no WhatsApp
              </a>
              <p className="mt-2 text-center text-[11px] text-emerald-100">
                Se o download não funcionar, fale com o suporte: {appConfig.contact.supportPhone}
              </p>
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
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30 sm:size-9"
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
                    Etapa {step} de 4 — {stepTitles[step - 1]}
                  </p>

                  <div className="my-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="bg-brand-600 h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${(step * 100) / 4}%` }}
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
                          error={fieldErrors.cnpj}
                          onChange={(event) => handleCnpjChange(event.target.value)}
                          onBlur={handleCnpjBlur}
                        />
                        <TextField
                          label="CEP"
                          inputMode="numeric"
                          placeholder="00000-000"
                          value={form.cep}
                          error={fieldErrors.cep}
                          onChange={(event) => update('cep', maskCep(event.target.value))}
                        />
                        <div className="sm:col-span-2">
                          <TextField
                            label="Nome do estabelecimento"
                            placeholder="Nome fantasia"
                            value={form.business}
                            error={fieldErrors.business}
                            onChange={(event) => update('business', event.target.value)}
                          />
                        </div>
                      </div>

                      {cnpjLookup.status === 'loading' ? (
                        <div className="text-muted flex items-center gap-2.5 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-[13px]">
                          <Loader2 className="text-brand-600 size-4 animate-spin" />
                          Verificando CNPJ...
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
                            error={fieldErrors.street}
                            onChange={(event) => update('street', event.target.value)}
                          />
                        </div>
                        <TextField
                          label="Número"
                          value={form.number}
                          error={fieldErrors.number}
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
                          error={fieldErrors.district}
                          onChange={(event) => update('district', event.target.value)}
                        />
                        <TextField
                          label="Cidade"
                          value={form.city}
                          error={fieldErrors.city}
                          onChange={(event) => update('city', event.target.value)}
                        />
                        <TextField
                          label="Estado (UF)"
                          maxLength={2}
                          value={form.uf}
                          error={fieldErrors.uf}
                          onChange={(event) => update('uf', event.target.value.toUpperCase())}
                        />
                        <TextField
                          label="E-mail"
                          type="email"
                          value={form.email}
                          error={fieldErrors.email}
                          onChange={(event) => update('email', event.target.value)}
                        />
                        <TextField
                          label="Celular / WhatsApp"
                          inputMode="tel"
                          placeholder="(00) 00000-0000"
                          value={form.phone}
                          error={fieldErrors.phone}
                          onChange={(event) => update('phone', maskPhone(event.target.value))}
                        />
                        <div className="sm:col-span-2">
                          <SelectField
                            label="Seu estabelecimento está aberto para?"
                            value={form.operation}
                            onChange={(value) => update('operation', value)}
                            options={operationTypes}
                            placeholder="Selecione"
                            error={fieldErrors.operation}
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
                            error={fieldErrors.revenue}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <p
                            className={cn(
                              'mb-1.5 text-[13px] font-bold',
                              fieldErrors.hours ? 'text-red-700' : 'text-ink',
                            )}
                          >
                            Horário(s) de funcionamento
                          </p>
                          <div
                            role="group"
                            aria-invalid={fieldErrors.hours ? true : undefined}
                            className={cn(
                              'flex flex-wrap gap-2 rounded-[10px]',
                              fieldErrors.hours && 'ring-2 ring-red-300 ring-offset-2',
                            )}
                          >
                            {openingHours.map((hour) => {
                              const checked = form.hours.includes(hour)
                              return (
                                <label
                                  key={hour}
                                  className={cn(
                                    'flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-[13px] transition-colors',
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
                          {fieldErrors.hours ? (
                            <p className="mt-1.5 text-[11px] font-semibold text-red-600">
                              {fieldErrors.hours}
                            </p>
                          ) : null}
                        </div>

                        <div className="sm:col-span-2">
                          <SelectField
                            label="Restrição para entregas segunda ou sábado?"
                            value={form.restriction}
                            onChange={(value) => update('restriction', value)}
                            options={['Sim', 'Não']}
                            placeholder="Selecione"
                            error={fieldErrors.restriction}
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

                        <label
                          className={cn(
                            'flex items-start gap-2.5 text-[13px] leading-relaxed sm:col-span-2',
                            fieldErrors.consent ? 'font-semibold text-red-700' : 'text-muted',
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={form.consent}
                            onChange={(event) => update('consent', event.target.checked)}
                            aria-invalid={fieldErrors.consent ? true : undefined}
                            className="accent-brand-600 mt-0.5"
                          />
                          <span>
                            Autorizo o uso dos dados informados para contato sobre esta solicitação
                            comercial.
                            {fieldErrors.consent ? (
                              <span className="mt-1 block text-[11px] font-semibold text-red-600">
                                {fieldErrors.consent}
                              </span>
                            ) : null}
                          </span>
                        </label>
                      </div>

                      <p className="text-muted text-xs leading-relaxed">
                        Referência de avaliação: faturamento bruto em torno de R$ 30 mil/mês. Esse
                        valor não garante aprovação nem causa reprovação automática.
                      </p>
                    </div>
                  ) : null}

                  {step === 4 ? (
                    <div className="modal-slide-enter space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-muted text-sm leading-relaxed">
                          Escolha até dois equipamentos para o comodato. Toque para selecionar e
                          desmarcar.
                        </p>
                        <span
                          className={cn(
                            'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold',
                            form.equipments.length >= 2
                              ? 'bg-brand-50 text-brand-700'
                              : 'bg-slate-100 text-slate-500',
                          )}
                        >
                          {form.equipments.length}/2
                        </span>
                      </div>

                      <div
                        role="group"
                        aria-invalid={fieldErrors.equipments ? true : undefined}
                        className={cn(
                          'grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3',
                          fieldErrors.equipments && 'rounded-2xl p-1 ring-2 ring-red-300',
                        )}
                      >
                        {equipments.map((option) => {
                          const selected = form.equipments.includes(option.name)
                          const atLimit = form.equipments.length >= 2
                          const disabled = atLimit && !selected

                          return (
                            <button
                              key={option.slug}
                              type="button"
                              onClick={() => toggleEquipment(option.name)}
                              aria-pressed={selected}
                              disabled={disabled}
                              className={cn(
                                'flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                                selected
                                  ? 'border-brand-600 ring-brand-600/20 ring-2'
                                  : fieldErrors.equipments
                                    ? 'border-red-300 hover:border-red-400'
                                    : 'border-slate-200 hover:border-slate-300',
                              )}
                            >
                              <div className="relative">
                                <Media
                                  slug={option.slug}
                                  alt={`Imagem ilustrativa de ${option.name}`}
                                  fit="contain"
                                  imageClassName="p-2"
                                  className="aspect-[4/3] bg-white"
                                />
                                {selected ? (
                                  <span className="bg-brand-600 absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full text-white shadow-sm sm:top-2 sm:right-2 sm:size-7">
                                    <Check className="size-3.5 sm:size-4" />
                                  </span>
                                ) : null}
                              </div>
                              <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                                <p className="text-ink text-[13px] leading-snug font-semibold sm:text-sm">
                                  {option.name}
                                </p>
                                <p className="text-muted mt-1 line-clamp-2 text-[11px] leading-relaxed">
                                  {option.description}
                                </p>
                                <span
                                  className={cn(
                                    'mt-auto pt-2 text-[10px] font-bold sm:text-[11px]',
                                    selected ? 'text-brand-600' : 'text-slate-400',
                                  )}
                                >
                                  {selected ? 'Selecionado' : 'Selecionar'}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>

                      {form.equipments.length >= 2 ? (
                        <p className="text-[11px] font-semibold text-amber-700">
                          Limite de 2 equipamentos. Desmarque um para escolher outro.
                        </p>
                      ) : null}

                      {fieldErrors.equipments ? (
                        <p className="text-[11px] font-semibold text-red-600">
                          {fieldErrors.equipments}
                        </p>
                      ) : null}

                      <p className="text-muted text-xs leading-relaxed">
                        A disponibilidade e a aprovação do equipamento dependem da avaliação
                        comercial.
                      </p>
                    </div>
                  ) : null}

                  {error ? (
                    <div
                      role="alert"
                      className="mt-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold text-red-700"
                    >
                      <p>{error}</p>
                      {submitFailed ? (
                        <p className="mt-2 text-[12px] font-medium text-red-800">
                          Se o problema continuar, fale com o suporte:{' '}
                          <a
                            href={whatsappUrl(
                              `Olá! Preciso de ajuda com o cadastro.${form.cnpj ? ` CNPJ: ${form.cnpj}` : ''}`,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold underline underline-offset-2"
                          >
                            WhatsApp {appConfig.contact.supportPhone}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setStep((current) => Math.max(1, current - 1))
                        setError('')
                        setFieldErrors({})
                      }}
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
                      {step === 4 ? (
                        <>
                          Finalizar cadastro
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
