import { FileText, MessageCircle, Phone } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { appConfig, whatsappUrl } from '@/lib/config'
import { openSupportChat } from '@/lib/support'
import { SectionHeading } from './SectionHeading'

const channels = [
  {
    icon: FileText,
    title: 'Formulário',
    description: 'Cadastre seu estabelecimento e solicite avaliação comercial.',
    action: 'form' as const,
    label: 'Preencher cadastro',
  },
  {
    icon: MessageCircle,
    title: 'Atendimento online',
    description: 'Abra o chat para orientações iniciais. Atendimento humano ainda não integrado.',
    action: 'chat' as const,
    label: 'Abrir chat',
  },
  {
    icon: Phone,
    title: 'WhatsApp',
    description: 'Entre em contato pelo número configurado para a operação.',
    action: 'whatsapp' as const,
    label: 'Falar no WhatsApp',
  },
]

export function HelpCenter() {
  const { openRequest } = useRequestModal()

  return (
    <section id="atendimento" className="py-14 sm:py-16 lg:py-[90px]">
      <Container>
        <SectionHeading
          eyebrow="Central de atendimento"
          title="Como podemos ajudar?"
          description="Escolha a forma de contato mais conveniente para seu comércio."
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

              {channel.action === 'form' ? (
                <button
                  type="button"
                  onClick={() => openRequest()}
                  className={buttonStyles({ className: 'mt-6 w-full' })}
                >
                  {channel.label}
                </button>
              ) : null}

              {channel.action === 'chat' ? (
                <button
                  type="button"
                  onClick={openSupportChat}
                  className={buttonStyles({ className: 'mt-6 w-full' })}
                >
                  {channel.label}
                </button>
              ) : null}

              {channel.action === 'whatsapp' ? (
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonStyles({ className: 'mt-6 w-full' })}
                >
                  {channel.label}
                </a>
              ) : null}
            </article>
          ))}
        </div>

        <p className="text-muted mt-5 text-xs">
          Dúvidas? Envie um e-mail para{' '}
          <a href={`mailto:${appConfig.contact.email}`} className="text-wine-800 font-semibold">
            {appConfig.contact.email}
          </a>
          .
        </p>
      </Container>
    </section>
  )
}
