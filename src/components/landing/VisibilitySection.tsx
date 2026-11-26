import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Media } from '@/components/ui/Media'
import { SectionHeading } from './SectionHeading'

export function VisibilitySection() {
  const { openRequest } = useRequestModal()

  return (
    <section className="bg-light py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <div className="grid items-center gap-9 lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <SectionHeading
              eyebrow="Soluções para seu comércio"
              title="Mais visibilidade para suas bebidas."
            />
            <p className="text-muted mt-4 max-w-xl text-[15px] leading-relaxed sm:text-base">
              Expositores verticais, balcões refrigerados e opções compactas podem ajudar na
              organização e na apresentação das bebidas no ponto de venda.
            </p>
            <p className="text-muted mt-3 max-w-xl text-[15px] leading-relaxed sm:text-base">
              Solicite uma avaliação. A aprovação e a disponibilidade de cada equipamento dependem
              dos critérios comerciais aplicáveis.
            </p>
            <button
              type="button"
              onClick={() => openRequest()}
              className={buttonStyles({ className: 'mt-6' })}
            >
              Quero me cadastrar agora
            </button>
          </div>

          <Media
            slug="equip-3"
            alt="Expositor refrigerado de três portas com identidade visual Coca-Cola"
            fit="contain"
            className="bg-blush aspect-[4/5] rounded-[24px] shadow-[0_20px_60px_rgba(110,11,23,0.1)] sm:aspect-[4/3] sm:rounded-[30px] lg:h-[390px]"
          />
        </div>
      </Container>
    </section>
  )
}
