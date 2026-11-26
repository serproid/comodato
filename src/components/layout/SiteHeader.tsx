import { Link } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { Container } from '@/components/ui/Container'
import { buttonStyles } from '@/components/ui/buttonStyles'

const navLinks = [
  { label: 'Recursos', href: '#recursos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Contato', href: '#contato' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/login"
            className={buttonStyles({
              variant: 'ghost',
              size: 'sm',
              className: 'hidden sm:inline-flex',
            })}
          >
            Entrar
          </Link>
          <a href="#contato" className={buttonStyles({ size: 'sm' })}>
            Solicitar demo
          </a>
        </div>
      </Container>
    </header>
  )
}
