import { X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { useRequestModal } from '@/components/request/requestModalContext'
import { cn } from '@/lib/cn'

const navLinks = [
  { label: 'Início', href: '#inicio' },
  { label: 'Quem somos', href: '#sobre' },
  { label: 'Equipamentos', href: '#equipamentos' },
  { label: 'Bebidas', href: '#portfolio' },
  { label: 'Contato', href: '#rodape' },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { openRequest } = useRequestModal()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 shadow-[0_3px_15px_rgba(0,0,0,0.06)] backdrop-blur-md">
      <Container className="relative flex min-h-16 items-center justify-between gap-4 lg:min-h-[82px]">
        <Logo className="shrink-0" />

        <nav
          className="text-ink hidden items-center gap-7 text-[13px] font-bold lg:flex"
          aria-label="Navegação principal"
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-brand-600 transition-colors">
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
              size: 'md',
              className: 'hidden min-[420px]:inline-flex',
            })}
          >
            Quero solicitar equipamento
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="text-ink flex size-11 flex-col items-center justify-center gap-1.5 lg:hidden"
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
            'absolute inset-x-0 top-full border-t border-slate-100 bg-white px-5 py-2 shadow-[0_12px_20px_rgba(0,0,0,0.08)] lg:hidden',
            menuOpen ? 'block' : 'hidden',
          )}
        >
          <nav className="flex flex-col" aria-label="Navegação mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-ink border-b border-slate-100 py-3.5 text-[15px] font-semibold"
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
            className={buttonStyles({ className: 'mt-4 mb-2 w-full' })}
          >
            Quero solicitar equipamento
          </button>
          <Link
            to="/admin/login"
            className="text-muted hover:text-ink block pb-3 text-center text-xs font-medium"
          >
            Acesso administrativo
          </Link>
        </div>
      </Container>
    </header>
  )
}
