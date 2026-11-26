export const appConfig = {
  name: 'Solar Comodatos',
  brand: 'Coca-Cola',
  subtitle: 'Equipamentos em comodato',
  description:
    'Portal de interesse comercial em equipamentos em comodato. Não é o site oficial da Coca-Cola ou da Coca-Cola FEMSA.',
  contact: {
    email: 'atendimento@solarcomodatos.com.br',
    phone: '+55 19 99850-5139',
    whatsapp: '5519998505139',
    whatsappMessage: 'Olá! Gostaria de atendimento sobre equipamentos em comodato.',
  },
  app: {
    name: 'Aplicativo oficial',
    downloadUrl: import.meta.env.VITE_APP_DOWNLOAD_URL?.trim() ?? '',
    description: 'Para finalizar seu cadastro e fazer pedidos, continue pelo aplicativo oficial.',
  },
} as const

export function whatsappUrl(message: string = appConfig.contact.whatsappMessage) {
  return `https://wa.me/${appConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`
}
