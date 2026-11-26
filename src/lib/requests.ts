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
  equipments: string[]
  notes: string
  consent: boolean
}

export type SubmitResult = {
  protocol: string
  persisted: boolean
  existing: boolean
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
 * Envia o cadastro pela RPC `criar_solicitacao`.
 *
 * A inserção direta na tabela é bloqueada por RLS; a função no banco valida,
 * normaliza, garante unicidade do CNPJ aprovado e devolve o protocolo.
 */
export async function submitEquipmentRequest(request: EquipmentRequest): Promise<SubmitResult> {
  if (!isSupabaseConfigured || !supabase) {
    await delay(700)
    const protocol = createProtocol()
    console.info('[dev] cadastro simulado (Supabase não configurado)', { protocol })
    return { protocol, persisted: false, existing: false }
  }

  const payload = {
    cnpj: digits(request.cnpj),
    razao_social: request.razaoSocial.trim() || null,
    situacao_cadastral: request.situacaoCadastral.trim() || null,
    cep: digits(request.cep),
    nome_fantasia: request.business.trim(),
    endereco: request.street.trim(),
    numero: request.number.trim(),
    complemento: request.complement.trim() || null,
    bairro: request.district.trim(),
    cidade: request.city.trim(),
    estado: request.uf.trim().toUpperCase(),
    email: request.email.trim(),
    telefone: digits(request.phone),
    whatsapp: digits(request.phone),
    tipo_atendimento: request.operation,
    faixa_faturamento: request.revenue,
    horario_funcionamento: request.hours.join('; '),
    restricao_entrega: request.restriction === 'Sim',
    equipamento_interesse: request.equipments.join('; '),
    equipamentos_selecionados: request.equipments,
    observacoes: request.notes.trim() || null,
    aceite_privacidade: request.consent,
  }

  const { data, error } = await supabase.rpc('criar_solicitacao', { p_payload: payload })

  if (error) {
    throw new Error(error.message)
  }

  const created = Array.isArray(data) ? data[0] : null

  if (!created?.protocolo) {
    throw new Error('Não foi possível criar o cadastro.')
  }

  return {
    protocol: created.protocolo,
    persisted: true,
    existing: Boolean(created.ja_existia),
  }
}
