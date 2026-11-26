import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Logo } from '@/components/ui/Logo'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-50 px-5 text-center">
      <Logo />
      <div className="space-y-3">
        <p className="text-brand-600 text-sm font-semibold">Erro 404</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Página não encontrada
        </h1>
        <p className="max-w-md text-slate-600">
          O endereço que você tentou acessar não existe ou foi movido.
        </p>
      </div>
      <Link to="/" className={buttonStyles({ size: 'md' })}>
        <ArrowLeft className="size-4" />
        Voltar para o início
      </Link>
    </div>
  )
}
