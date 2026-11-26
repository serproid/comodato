import { Boxes, ClipboardCheck, Headset, MapPin } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { audiences } from '@/content/site'

const benefits = [
  {
    icon: Boxes,
    title: 'Equipamentos em comodato',
    description: 'Solicite uma avaliação comercial para o seu ponto de venda.',
  },
  {
    icon: MapPin,
    title: 'Cobertura por região',
    description: 'Disponibilidade e condições conforme a localidade.',
  },
  {
    icon: ClipboardCheck,
    title: 'Condições sob avaliação',
    description: 'Análise do perfil e da operação do estabelecimento.',
  },
  {
    icon: Headset,
    title: 'Atendimento humano',
    description: 'Orientação da equipe Solar em cada etapa do cadastro.',
  },
]

export function BenefitsStrip() {
  return (
    <section className="bg-ink py-7 text-white">
      <Container>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-3">
              <span className="bg-brand-600 flex size-10 shrink-0 items-center justify-center rounded-lg text-white">
                <benefit.icon className="size-5" />
              </span>
              <div>
                <p className="text-[13px] font-bold">{benefit.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-white/60">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <p className="text-[10px] font-bold tracking-[0.18em] text-white/55 uppercase sm:text-[11px]">
            {audiences.join('  •  ')}
          </p>
        </div>
      </Container>
    </section>
  )
}
