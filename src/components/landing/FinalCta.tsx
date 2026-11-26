import { ArrowUpRight } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'

export function FinalCta() {
  const { openRequest } = useRequestModal()

  return (
    <section className="bg-light py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-ink text-[clamp(2rem,3.4vw,3.0625rem)] leading-[1.12] font-semibold text-balance">
            Ainda não solicitou seu equipamento?
          </h2>
          <p className="text-muted mx-auto mt-4 max-w-xl text-[15px] leading-relaxed sm:text-base">
            Preencha o cadastro e envie seu interesse para avaliação.
          </p>
          <button
            type="button"
            onClick={() => openRequest()}
            className={buttonStyles({ size: 'md', className: 'mt-6' })}
          >
            Cadastre-se agora
          </button>
        </div>

        <div className="bg-wine-900 mt-12 flex flex-col justify-between gap-6 rounded-[22px] p-7 text-white sm:rounded-[32px] sm:p-9 lg:flex-row lg:items-center lg:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-black tracking-[0.12em] text-[#ffb6b0] uppercase">
              Seu próximo passo
            </p>
            <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,3.0625rem)] leading-[1.12] font-semibold text-balance">
              Transforme seu ponto de venda.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              Faça o cadastro e conheça as possibilidades para seu comércio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openRequest()}
            className={buttonStyles({ variant: 'white', size: 'lg', className: 'shrink-0' })}
          >
            Quero ser parceiro Solar
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </Container>
    </section>
  )
}
