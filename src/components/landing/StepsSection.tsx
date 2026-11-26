import { Container } from '@/components/ui/Container'
import { steps } from '@/content/site'
import { SectionHeading } from './SectionHeading'

export function StepsSection() {
  return (
    <section id="como" className="bg-light py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <SectionHeading eyebrow="Como funciona" title="Seu cadastro em três passos." />

        <div className="mt-8 grid gap-7 sm:mt-9 lg:grid-cols-3 lg:gap-[30px]">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-slate-300 pt-6">
              <strong className="font-display text-brand-600 text-[48px] leading-none font-black sm:text-[60px]">
                {step.number}
              </strong>
              <h3 className="text-ink mt-2 text-xl font-semibold sm:text-[22px]">{step.title}</h3>
              <p className="text-muted mt-2 text-sm leading-relaxed sm:text-[15px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
