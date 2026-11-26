import type { SolicitacaoInsert } from '@/lib/database.types'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export type EquipmentRequest = {
  cnpj: string
  cep: string
  business: string
  razaoSocial: string
  situacaoCadastral: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  uf: string
  email: string
  phone: string
  operation: string
  revenue: string
  hours: string[]
  restriction: string
  equipment: string
  notes: string
  consent: boolean
}

export type SubmitResult = {
  protocol: string
  persisted: boolean
}

const digits = (value: string) => value.replace(/\D/g, '')

function createProtocol() {
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  const code = Array.from(bytes, (byte) => (byte % 36).toString(36))
    .join('')
    .toUpperCase()

  return `SOL-${code}`
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Envia o cadastro para o Supabase quando as variáveis VITE_SUPABASE_URL e
 * VITE_SUPABASE_ANON_KEY estão configuradas. Sem elas, mantém o stub local
 * (nada é gravado) para permitir testar o fluxo da interface.
 */
export async function submitEquipmentRequest(payload: EquipmentRequest): Promise<SubmitResult> {
  const protocol = createProtocol()

  const row: SolicitacaoInsert = {
    protocolo: protocol,
    cnpj: digits(payload.cnpj),
    razao_social: payload.razaoSocial || null,
    situacao_cadastral: payload.situacaoCadastral || null,
    cep: digits(payload.cep),
    nome_fantasia: payload.business.trim(),
    endereco: payload.street.trim(),
    numero: payload.number.trim(),
    complemento: payload.complement.trim() || null,
    bairro: payload.district.trim(),
    cidade: payload.city.trim(),
    estado: payload.uf.trim().toUpperCase(),
    email: payload.email.trim(),
    telefone: digits(payload.phone),
    whatsapp: digits(payload.phone),
    tipo_atendimento: payload.operation,
    faixa_faturamento: payload.revenue,
    horario_funcionamento: payload.hours.join('; '),
    restricao_entrega: payload.restriction === 'Sim',
    equipamento_interesse: payload.equipment,
    observacoes: payload.notes.trim() || null,
    aceite_privacidade: payload.consent,
    // Mantém coerência com a tela verde de aprovação. Ajuste quando houver
    // uma análise comercial/validação real antes de aprovar.
    status: 'aprovado',
    origem: 'site',
  }

  if (!isSupabaseConfigured || !supabase) {
    await delay(700)
    console.info('[dev] cadastro simulado (Supabase não configurado)', { protocol })
    return { protocol, persisted: false }
  }

  const { error } = await supabase.from('solicitacoes').insert(row)

  if (error) {
    throw new Error(`Falha ao salvar o cadastro: ${error.message}`)
  }

  return { protocol, persisted: true }
}
