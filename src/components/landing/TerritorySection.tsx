import { MapPin } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from './SectionHeading'

export function TerritorySection() {
  const { openRequest } = useRequestModal()

  return (
    <section className="py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <div className="grid items-center gap-9 lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <SectionHeading
              eyebrow="Atendimento comercial"
              title="Seu ponto de venda merece atenção."
            />
            <p className="text-muted mt-4 max-w-xl text-[15px] leading-relaxed sm:text-base">
              Nossa equipe recebe solicitações de estabelecimentos interessados em equipamentos para
              exposição de bebidas. O atendimento depende da região e da avaliação de cada cadastro.
            </p>
            <button
              type="button"
              onClick={() => openRequest()}
              className={buttonStyles({ className: 'mt-6' })}
            >
              Solicitar análise do meu comércio
            </button>
          </div>

          <div className="text-wine-900 flex min-h-[260px] flex-col items-center justify-center rounded-[30px] bg-[#f4e7eb] p-8 text-center sm:min-h-[350px] sm:rounded-[40px]">
            <p className="font-display text-[clamp(28px,7vw,40px)] leading-[1.08] font-extrabold lg:text-[clamp(34px,4vw,55px)]">
              Seu comércio
              <br />
              <strong className="text-brand-600">em destaque.</strong>
            </p>
            <MapPin className="text-wine-900 mt-5 size-10" strokeWidth={1.8} />
          </div>
        </div>
      </Container>
    </section>
  )
}
