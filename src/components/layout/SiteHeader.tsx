import { X } from 'lucide-react'
import { useState } from 'react'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { useRequestModal } from '@/components/request/requestModalContext'
import { cn } from '@/lib/cn'

const navLinks = [
  { label: 'Equipamentos', href: '#equipamentos' },
  { label: 'Como funciona', href: '#como' },
  { label: 'Atendimento', href: '#atendimento' },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { openRequest } = useRequestModal()

  return (
    <header className="bg-brand-600 sticky top-0 z-40 text-white shadow-[0_3px_15px_rgba(0,0,0,0.14)]">
      <Container className="relative flex min-h-16 items-center justify-between gap-4 lg:min-h-[82px]">
        <Logo tone="light" className="shrink-0" />

        <nav
          className="hidden items-center gap-7 text-[13px] font-extrabold lg:flex"
          aria-label="Navegação principal"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="text-white/90 hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openRequest()}
            className={buttonStyles({
              variant: 'wine',
              className:
                'hidden h-11 px-3.5 text-xs min-[360px]:inline-flex sm:h-[46px] sm:px-[23px] sm:text-sm',
            })}
          >
            <span className="sm:hidden">Cadastrar</span>
            <span className="hidden sm:inline">Quero me cadastrar agora</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="flex size-11 flex-col items-center justify-center gap-1.5 text-white lg:hidden"
          >
            {menuOpen ? (
              <X className="size-6" />
            ) : (
              <>
                <span className="h-0.5 w-5 rounded-full bg-current" />
                <span className="h-0.5 w-5 rounded-full bg-current" />
                <span className="h-0.5 w-5 rounded-full bg-current" />
              </>
            )}
          </button>
        </div>

        <div
          id="mobile-nav"
          className={cn(
            'bg-brand-700 absolute inset-x-0 top-full px-5 py-2 shadow-[0_12px_20px_rgba(0,0,0,0.18)] lg:hidden',
            menuOpen ? 'block' : 'hidden',
          )}
        >
          <nav className="flex flex-col" aria-label="Navegação mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/20 py-3.5 text-[15px] font-semibold text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              openRequest()
            }}
            className={buttonStyles({ variant: 'wine', className: 'mt-4 mb-2 w-full' })}
          >
            Quero me cadastrar agora
          </button>
        </div>
      </Container>
    </header>
  )
}
