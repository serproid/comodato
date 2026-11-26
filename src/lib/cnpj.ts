/**
 * Consulta de CNPJ na BrasilAPI (https://brasilapi.com.br) — API pública,
 * gratuita e com CORS liberado.
 *
 * Em produção, o ideal é passar essa consulta por um Worker/Function nosso para
 * cache e controle de rate limit. A interface abaixo já isola o provedor para
 * facilitar essa troca.
 */
export type CnpjCompany = {
  cnpj: string
  razaoSocial: string
  nomeFantasia: string
  situacao: string
  ativa: boolean
  cep: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  uf: string
  email: string
  phone: string
}

type BrasilApiCnpjResponse = {
  cnpj?: string
  razao_social?: string
  nome_fantasia?: string | null
  descricao_situacao_cadastral?: string
  cep?: string | number | null
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  municipio?: string | null
  uf?: string | null
  email?: string | null
  ddd_telefone_1?: string | null
  ddd_telefone_2?: string | null
}

const onlyDigits = (value: string | number | null | undefined) =>
  String(value ?? '').replace(/\D/g, '')

export async function lookupCnpj(cnpj: string, signal?: AbortSignal): Promise<CnpjCompany> {
  const normalized = onlyDigits(cnpj)

  if (normalized.length !== 14) {
    throw new Error('CNPJ inválido.')
  }

  let response: Response

  try {
    response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${normalized}`, {
      headers: { Accept: 'application/json' },
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Falha de conexão ao consultar o CNPJ.')
  }

  if (!response.ok) {
    if (response.status === 404) throw new Error('CNPJ não encontrado na base pública.')
    if (response.status === 429) {
      throw new Error('Muitas consultas em sequência. Aguarde e tente novamente.')
    }
    throw new Error('Não foi possível consultar o CNPJ agora.')
  }

  const data = (await response.json()) as BrasilApiCnpjResponse
  const situacao = data.descricao_situacao_cadastral?.trim() ?? ''
  const number = data.numero?.trim() ?? ''
  const rawCep = onlyDigits(data.cep)

  let street = data.logradouro?.trim() ?? ''

  if (number && street.toLowerCase().endsWith(number.toLowerCase())) {
    const withoutNumber = street
      .slice(0, -number.length)
      .replace(/[,\s-]+$/, '')
      .trim()
    if (withoutNumber) street = withoutNumber
  }

  return {
    cnpj: data.cnpj ?? normalized,
    razaoSocial: data.razao_social?.trim() ?? '',
    nomeFantasia: data.nome_fantasia?.trim() ?? '',
    situacao,
    ativa: situacao.toUpperCase() === 'ATIVA',
    cep: rawCep ? rawCep.padStart(8, '0') : '',
    street,
    number,
    complement: data.complemento?.trim() ?? '',
    district: data.bairro?.trim() ?? '',
    city: data.municipio?.trim() ?? '',
    uf: (data.uf ?? '').toUpperCase(),
    email: data.email?.trim() ?? '',
    phone: onlyDigits(data.ddd_telefone_1 || data.ddd_telefone_2),
  }
}
