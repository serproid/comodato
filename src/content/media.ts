/**
 * Slots de mídia da landing.
 *
 * Solte os arquivos em `src/assets/media/` usando o slug como nome do arquivo
 * (jpg, jpeg, png, webp, avif ou svg). Ex.: `hero-equipamento.jpg`.
 * O componente `Media` detecta o arquivo automaticamente; enquanto ele não
 * existir, é exibido um placeholder com o nome esperado.
 */
export const mediaSlots = {
  logo: { slug: 'logo', recommended: 'SVG ou PNG com fundo transparente' },
  hero: { slug: 'hero-equipamento', recommended: '1200×900 px (4:3)' },
  about: { slug: 'equip-3', recommended: '1200×900 px (4:3)' },
  categories: {
    1: { slug: 'categoria-1', recommended: '1000×750 px (4:3)' },
    2: { slug: 'categoria-2', recommended: '1000×750 px (4:3)' },
    3: { slug: 'categoria-3', recommended: '1000×750 px (4:3)' },
    4: { slug: 'categoria-4', recommended: '1000×750 px (4:3)' },
  },
} as const

const files = import.meta.glob('../assets/media/*.{jpg,jpeg,png,webp,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const mediaBySlug = new Map<string, string>()

for (const [path, url] of Object.entries(files)) {
  const filename = path.split('/').pop() ?? ''
  const slug = filename.replace(/\.[^.]+$/, '').toLowerCase()
  mediaBySlug.set(slug, url)
}

export function getMedia(slug: string) {
  return mediaBySlug.get(slug.toLowerCase())
}
