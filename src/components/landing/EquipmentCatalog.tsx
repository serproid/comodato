import { useRequestModal } from '@/components/request/requestModalContext'
import { Container } from '@/components/ui/Container'
import { Media } from '@/components/ui/Media'
import { equipments } from '@/content/equipments'
import { cn } from '@/lib/cn'
import { SectionHeading } from './SectionHeading'

export function EquipmentCatalog() {
  const { openRequest } = useRequestModal()

  return (
    <section id="equipamentos" className="py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <SectionHeading
          eyebrow="Catálogo completo"
          title="Equipamentos para cada tipo de negócio."
          description="Veja imagens ilustrativas de equipamentos com identidade visual Coca-Cola e escolha o tipo ideal para seu estabelecimento. As imagens com logotipo são montagens ilustrativas, não fotografias oficiais de modelos disponíveis. Condições e disponibilidade dependem de confirmação comercial."
        />

        <div className="mt-9 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {equipments.map((equipment) => (
            <article
              key={equipment.slug}
              className="group overflow-hidden rounded-[19px] border border-slate-200 bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_35px_rgba(0,0,0,0.1)]"
            >
              <Media
                slug={equipment.slug}
                alt={`Imagem ilustrativa de ${equipment.name}`}
                fit={equipment.contain ? 'contain' : 'cover'}
                imageClassName={equipment.contain ? 'p-6' : undefined}
                className={cn('aspect-[3/4]', equipment.contain && 'bg-white')}
              />

              <div className="p-5 sm:p-6">
                <h3 className="text-ink text-[20px] font-semibold sm:text-[23px]">
                  {equipment.name}
                </h3>
                <p className="text-muted mt-2 min-h-11 text-sm leading-relaxed">
                  {equipment.description}
                </p>
                <button
                  type="button"
                  onClick={() => openRequest(equipment.name)}
                  className="text-brand-600 hover:text-brand-700 mt-2 inline-flex min-h-11 items-center py-2 text-sm font-black transition-colors"
                >
                  Consultar disponibilidade →
                </button>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
