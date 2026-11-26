import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Media } from '@/components/ui/Media'

export function Hero() {
  const { openRequest } = useRequestModal()

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[linear-gradient(145deg,#f5f5f5,#ffffff)]"
    >
      <div
        aria-hidden="true"
        className="border-wine-900/10 pointer-events-none absolute -top-48 -right-64 size-[570px] rotate-[30deg] rounded-[140px] border-[65px]"
      />

      <Container className="relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:py-[65px]">
        <div>
          <p className="text-brand-600 text-xs font-black tracking-[0.12em] uppercase">
            Soluções para seu ponto de venda
          </p>

          <h1 className="text-ink mt-4 text-[clamp(36px,8.7vw,51px)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance lg:text-[clamp(42px,5vw,72px)] lg:leading-[1.04]">
            Seu comércio merece <span className="text-brand-600">mais destaque.</span>
          </h1>

          <p className="mt-5 max-w-[490px] text-[15px] leading-relaxed text-[#60646b] sm:text-[17px]">
            {' '}
            Conheça opções de equipamentos para exposição e refrigeração de bebidas Coca-Cola.
            Solicite uma avaliação comercial para seu estabelecimento.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => openRequest()}
              className={buttonStyles({ size: 'md' })}
            >
              Solicitar equipamento
              <ArrowUpRight className="size-4" />
            </button>
            <a href="#equipamentos" className={buttonStyles({ variant: 'outline', size: 'md' })}>
              Conhecer modelos
              <ArrowDownRight className="size-4" />
            </a>
          </div>

          <p className="text-muted mt-5 max-w-[490px] text-xs leading-relaxed">
            Disponibilidade, condições e aprovação sujeitas à avaliação comercial e região.
          </p>
        </div>

        <div className="relative">
          <div className="bg-blush rounded-[23px] p-2.5 shadow-[0_20px_60px_rgba(110,11,23,0.12)] sm:rounded-[35px] sm:p-4">
            <Media
              slug="equip-1"
              alt="Geladeira expositora com identidade visual Coca-Cola"
              priority
              fit="contain"
              hint="425×578 px (original)"
              className="bg-blush aspect-[4/5] rounded-[18px] sm:aspect-[4/3] sm:rounded-[26px] lg:h-[410px]"
            />
          </div>

          <div className="text-ink absolute bottom-3 left-3 rounded-2xl bg-white px-4 py-3 text-xs font-bold shadow-[0_12px_35px_rgba(0,0,0,0.14)] sm:-bottom-5 sm:left-6 sm:px-5 sm:py-4 sm:text-sm">
            <span className="text-brand-600 mr-1.5">✓</span>
            Mais visibilidade para suas bebidas
          </div>
        </div>
      </Container>
    </section>
  )
}
