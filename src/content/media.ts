/**
 * Resolve as mídias de `src/assets/media` pelo slug (nome do arquivo sem extensão).
 *
 * As imagens da referência já estão incluídas. Para trocar por uma versão
 * oficial, substitua o arquivo mantendo o mesmo slug (ex.: `equip-1.jpg`).
 * Formatos aceitos: jpg, jpeg, png, webp, avif e svg.
 */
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
