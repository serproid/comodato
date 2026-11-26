import { Link } from 'react-router-dom'
import { appConfig } from '@/lib/config'
import { cn } from '@/lib/cn'

export function Logo({ to = '/', className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)}>
      <span className="bg-brand-600 flex size-9 items-center justify-center rounded-xl text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <path
            d="M16 8a5.5 5.5 0 1 0 0 8"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="text-lg font-semibold tracking-tight text-slate-900">{appConfig.name}</span>
    </Link>
  )
}
