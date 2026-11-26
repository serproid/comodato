export const steps = [
  {
    number: '01',
    title: 'Informe seus dados',
    description: 'Preencha CNPJ, CEP e informações do estabelecimento.',
  },
  {
    number: '02',
    title: 'Conte sobre o comércio',
    description: 'Informe horário, faturamento bruto mensal e equipamento desejado.',
  },
  {
    number: '03',
    title: 'Receba uma avaliação',
    description: 'A equipe verifica o perfil, a região e as condições comerciais aplicáveis.',
  },
] as const

export const audiences = ['Mercados', 'Mercearias', 'Padarias', 'Bares', 'Conveniências'] as const

export const revenueRanges = [
  'Até R$ 10 mil',
  'R$ 10 mil a R$ 20 mil',
  'R$ 20 mil a R$ 30 mil',
  'R$ 30 mil a R$ 50 mil',
  'R$ 50 mil a R$ 100 mil',
  'Acima de R$ 100 mil',
] as const

export const operationTypes = ['Comprar no local', 'Somente entrega', 'Ambos'] as const

export const openingHours = ['Diurno (8h–18h)', 'Noturno (16h–22h)', 'Integral (8h–22h)'] as const
