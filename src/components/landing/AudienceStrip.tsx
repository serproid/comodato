import { Container } from '@/components/ui/Container'
import { audiences } from '@/content/site'

export function AudienceStrip() {
  return (
    <div className="bg-ink py-5 text-white">
      <Container className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11px] font-bold tracking-[0.08em] uppercase sm:text-[13px]">
        {audiences.map((audience, index) => (
          <span key={audience} className="flex items-center gap-3">
            {index > 0 ? <span className="text-brand-500">•</span> : null}
            <span>{audience}</span>
          </span>
        ))}
      </Container>
    </div>
  )
}
