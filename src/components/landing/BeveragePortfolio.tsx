import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Media } from '@/components/ui/Media'
import { beverageCategories } from '@/content/categories'
import { SectionHeading } from './SectionHeading'

export function BeveragePortfolio() {
  const { openRequest } = useRequestModal()

  return (
    <section id="conheca" className="py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <SectionHeading
          eyebrow="Conheça nosso portfólio"
          title="Bebidas que fazem parte do seu negócio"
          description="Uma apresentação visual das categorias de bebidas e das soluções de exposição para seu comércio."
        />

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-6">
          {beverageCategories.map((category) => (
            <article
              key={category.slug}
              className="border-wine-border flex flex-col rounded-[19px] border bg-[linear-gradient(180deg,#ffffff_65%,var(--color-cream))] p-3 sm:rounded-[22px] sm:p-6"
            >
              <Media
                slug={category.slug}
                alt={`Referência visual para ${category.name}`}
                fit="contain"
                className="h-[140px] rounded-xl bg-white sm:h-[260px]"
              />
              <h3 className="text-wine-900 mt-3 text-[18px] font-semibold sm:mt-5 sm:text-[25px]">
                {category.name}
              </h3>
              <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-[#65616b] sm:mt-2 sm:text-sm">
                {category.description}
              </p>
              <button
                type="button"
                onClick={() => openRequest()}
                className={buttonStyles({
                  className:
                    'mt-3 h-11 w-full px-2 text-xs sm:mt-4 sm:h-[46px] sm:w-fit sm:px-5 sm:text-sm',
                })}
              >
                <span className="sm:hidden">Consultar</span>
                <span className="hidden sm:inline">Consultar disponibilidade</span>
              </button>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
