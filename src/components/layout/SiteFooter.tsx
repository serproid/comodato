import { MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { useRequestModal } from '@/components/request/requestModalContext'
import { appConfig, whatsappUrl } from '@/lib/config'

const navLinks = [
  { label: 'Equipamentos', href: '#equipamentos' },
  { label: 'Portfólio', href: '#conheca' },
  { label: 'Como funciona', href: '#como' },
  { label: 'Atendimento', href: '#atendimento' },
]

export function SiteFooter() {
  const { openRequest } = useRequestModal()

  return (
    <footer id="rodape" className="bg-wine-900 pt-14 pb-24 text-white sm:pb-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1.5fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
              {appConfig.description}
            </p>
          </div>

          <div>
            <p className="text-sm font-bold">Navegação</p>
            <nav
              className="mt-4 flex flex-col gap-2.5 text-sm text-white/80"
              aria-label="Navegação do rodapé"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="flex min-h-11 w-fit items-center hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <p className="text-sm font-bold">Comece agora</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
              O atendimento e a análise comercial começam pelo cadastro do seu estabelecimento.
            </p>
            <button
              type="button"
              onClick={() => openRequest()}
              className={buttonStyles({ size: 'md', className: 'mt-5' })}
            >
              Quero me cadastrar agora
            </button>

            <div className="mt-5 border-t border-white/20 pt-4">
              <p className="text-sm font-bold">Suporte</p>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/90 transition-colors hover:text-white"
              >
                <MessageCircle className="size-4 shrink-0" />
                WhatsApp {appConfig.contact.supportPhone}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/25 pt-5 text-xs leading-relaxed text-white/65">
          <p>
            Portal em desenvolvimento • Imagens editadas e ilustrativas: não representam modelos
            oficiais, disponibilidade ou parceria com a Coca-Cola. •{' '}
            <Link to="/admin/login" className="underline underline-offset-2 hover:text-white">
              Acesso administrativo
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  )
}
