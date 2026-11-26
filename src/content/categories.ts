export type BeverageCategory = {
  slug: string
  name: string
  description: string
}

export const beverageCategories: BeverageCategory[] = [
  {
    slug: 'categoria-1',
    name: 'Refrigerantes e bebidas',
    description: 'Opções de refrigerantes e bebidas para o ponto de venda.',
  },
  {
    slug: 'categoria-2',
    name: 'Cervejas',
    description: 'Categorias sujeitas à disponibilidade regional e restrição de idade.',
  },
  {
    slug: 'categoria-3',
    name: 'Destilados',
    description: 'Produtos destinados exclusivamente a maiores de 18 anos.',
  },
  {
    slug: 'categoria-4',
    name: 'Alimentos',
    description: 'Produtos para complementar o sortimento do estabelecimento.',
  },
]
