import { ClipboardList, FileText, Headset } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from './SectionHeading'

const channels = [
  {
    icon: FileText,
    title: 'Cadastro online',
    description: 'Preencha os dados do seu estabelecimento e envie para avaliação comercial.',
    label: 'Iniciar cadastro',
  },
  {
    icon: ClipboardList,
    title: 'Análise comercial',
    description:
      'A equipe avalia o perfil, a região e as condições aplicáveis a partir do cadastro.',
    label: 'Quero me cadastrar',
  },
  {
    icon: Headset,
    title: 'Atendimento da equipe',
    description:
      'O contato com a equipe comercial acontece após o envio do cadastro do estabelecimento.',
    label: 'Cadastrar meu comércio',
  },
]

export function HelpCenter() {
  const { openRequest } = useRequestModal()

  return (
    <section id="atendimento" className="py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <SectionHeading
          eyebrow="Atendimento"
          title="Como podemos ajudar?"
          description="Todo o atendimento começa pelo cadastro do estabelecimento."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:mt-9 lg:grid-cols-3">
          {channels.map((channel) => (
            <article
              key={channel.title}
              className="flex flex-col rounded-[22px] border border-slate-200 bg-white p-6 sm:p-7"
            >
              <span className="bg-brand-50 text-brand-600 flex size-12 items-center justify-center rounded-xl">
                <channel.icon className="size-6" />
              </span>
              <h3 className="text-ink mt-4 text-[22px] font-semibold sm:text-2xl">
                {channel.title}
              </h3>
              <p className="text-muted mt-2 flex-1 text-sm leading-relaxed">
                {channel.description}
              </p>

              <button
                type="button"
                onClick={() => openRequest()}
                className={buttonStyles({ className: 'mt-6 w-full' })}
              >
                {channel.label}
              </button>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
