export type EquipmentRequest = {
  cnpj: string
  cep: string
  business: string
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

/**
 * Stub de envio.
 *
 * TODO: substituir por `fetch` na API real (ex.: Cloudflare Worker/Function)
 * quando o endpoint estiver disponível. Nada é enviado hoje — o retorno é
 * apenas para validar o fluxo da interface.
 */
export async function submitEquipmentRequest(payload: EquipmentRequest) {
  await new Promise((resolve) => setTimeout(resolve, 700))

  console.info('[dev] solicitação de comodato (não enviada)', payload)

  const protocol = `SOL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  return { protocol }
}
