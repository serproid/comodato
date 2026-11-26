import { cn } from '@/lib/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <div
      className={cn(align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl', className)}
    >
      <p className="text-brand-600 text-xs font-black tracking-[0.12em] uppercase">{eyebrow}</p>
      <h2 className="text-ink mt-2.5 text-[clamp(2rem,3.4vw,3.0625rem)] leading-[1.12] font-semibold text-balance">
        {title}
      </h2>
      {description ? (
        <p className="text-muted mt-4 text-[15px] leading-relaxed sm:text-base">{description}</p>
      ) : null}
    </div>
  )
}
