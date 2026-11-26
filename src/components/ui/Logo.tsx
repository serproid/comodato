import { Link } from 'react-router-dom'
import { getMedia } from '@/content/media'
import { cn } from '@/lib/cn'

type LogoProps = {
  to?: string
  tone?: 'dark' | 'light'
  className?: string
}

export function Logo({ to = '/', tone = 'dark', className }: LogoProps) {
  const logo = getMedia('logo')

  if (logo) {
    return (
      <Link
        to={to}
        className={cn('inline-flex items-center', className)}
        aria-label="Solar Comodatos"
      >
        <img src={logo} alt="Solar Comodatos" className="h-11 w-auto" />
      </Link>
    )
  }

  return (
    <Link
      to={to}
      className={cn('inline-flex flex-col items-center leading-none', className)}
      aria-label="Coca-Cola — Equipamentos em comodato"
    >
      <span
        className={cn(
          'font-serif text-[29px] font-bold tracking-[-0.075em] italic sm:text-[33px] lg:text-[37px]',
          tone === 'light' ? 'text-white' : 'text-brand-600',
        )}
      >
        Coca-Cola
      </span>
      <span
        className={cn(
          'mt-1.5 text-[7px] font-bold tracking-[0.16em] uppercase sm:text-[9px] sm:tracking-[0.2em]',
          tone === 'light' ? 'text-white/85' : 'text-wine-900',
        )}
      >
        Equipamentos em comodato
      </span>
    </Link>
  )
}
