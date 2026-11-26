export type Equipment = {
  slug: string
  name: string
  description: string
  contain?: boolean
}

export const equipments: Equipment[] = [
  {
    slug: 'equip-1',
    name: 'Geladeira vertical 1 porta',
    description: 'Compacta para bares, padarias e mercearias.',
  },
  {
    slug: 'equip-2',
    name: 'Geladeira vertical 2 portas',
    description: 'Mais capacidade para mercados e conveniências.',
  },
  {
    slug: 'equip-3',
    name: 'Geladeira vertical 3 portas',
    description: 'Exposição ampliada para pontos de venda de alto movimento.',
  },
  {
    slug: 'equip-4',
    name: 'Balcão refrigerado',
    description: 'Acesso prático às bebidas no autosserviço.',
  },
  {
    slug: 'equip-5',
    name: 'Expositor compacto',
    description: 'Ideal para balcões e espaços reduzidos.',
  },
  {
    slug: 'equip-6',
    name: 'Expositor de balcão',
    description: 'Bebidas próximas do caixa e do atendimento.',
  },
  {
    slug: 'cooler-mini',
    name: 'Cooler',
    description: 'Opções para ações comerciais e eventos, conforme disponibilidade.',
    contain: true,
  },
  {
    slug: 'post-mix',
    name: 'Post-Mix',
    description: 'Soluções de bebidas servidas em copos, sujeitas à avaliação.',
  },
  {
    slug: 'mesas-cadeiras',
    name: 'Mesas e cadeiras',
    description: 'Materiais de apoio ao ponto de venda, conforme programa regional.',
  },
]
