export const appConfig = {
  name: 'Solar Comodatos',
  brand: 'Coca-Cola',
  subtitle: 'Equipamentos em comodato',
  description:
    'Portal de interesse comercial em equipamentos em comodato. Não é o site oficial da Coca-Cola ou da Coca-Cola FEMSA.',
  contact: {
    supportPhone: '+55 19 99850-5139',
    supportWhatsapp: '5519998505139',
  },
  app: {
    name: 'Aplicativo oficial',
    description: 'Para finalizar seu cadastro e fazer pedidos, continue pelo aplicativo oficial.',
  },
} as const

export function whatsappUrl(message: string = 'Olá! Preciso de ajuda.') {
  return `https://wa.me/${appConfig.contact.supportWhatsapp}?text=${encodeURIComponent(message)}`
}
