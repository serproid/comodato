import { ImageIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { getMedia } from '@/content/media'
import { cn } from '@/lib/cn'

type MediaProps = {
  slug: string
  alt: string
  className?: string
  imageClassName?: string
  fit?: 'cover' | 'contain'
  hint?: string
  priority?: boolean
  children?: ReactNode
}

export function Media({
  slug,
  alt,
  className,
  imageClassName,
  fit = 'cover',
  hint,
  priority = false,
  children,
}: MediaProps) {
  const src = getMedia(slug)

  return (
    <div className={cn('relative overflow-hidden bg-[#f7eeee]', className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          className={cn(
            'size-full',
            fit === 'cover' ? 'object-cover' : 'object-contain',
            imageClassName,
          )}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="text-wine-900/45 flex size-11 items-center justify-center rounded-full bg-white/80 shadow-sm">
            <ImageIcon className="size-5" aria-hidden="true" />
          </span>
          <p className="text-wine-900/70 max-w-56 text-xs font-semibold">{alt}</p>
          <p className="text-wine-900/45 text-[11px] leading-relaxed">
            src/assets/media/<span className="font-mono">{slug}</span>
          </p>
          {hint ? <p className="text-wine-900/40 text-[11px]">{hint}</p> : null}
        </div>
      )}
      {children}
    </div>
  )
}
