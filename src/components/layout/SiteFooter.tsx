import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { appConfig } from '@/lib/config'

const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer id="contato" className="border-t border-slate-200 bg-white">
      <Container className="py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-slate-600">{appConfig.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Produto</p>
              <a href="#recursos" className="block text-sm text-slate-600 hover:text-slate-900">
                Recursos
              </a>
              <a
                href="#como-funciona"
                className="block text-sm text-slate-600 hover:text-slate-900"
              >
                Como funciona
              </a>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Empresa</p>
              <a href="#contato" className="block text-sm text-slate-600 hover:text-slate-900">
                Contato
              </a>
              <Link to="/admin/login" className="block text-sm text-slate-600 hover:text-slate-900">
                Área do cliente
              </Link>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Contato</p>
              <a
                href="mailto:contato@exemplo.com"
                className="block text-sm text-slate-600 hover:text-slate-900"
              >
                contato@exemplo.com
              </a>
              <p className="text-sm text-slate-600">+55 (00) 00000-0000</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <p className="text-xs text-slate-500">
            © {currentYear} {appConfig.name}. Todos os direitos reservados.
          </p>
        </div>
      </Container>
    </footer>
  )
}
