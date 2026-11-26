import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Logo } from '@/components/ui/Logo'
import { isAuthenticated, signIn } from '@/lib/auth'
import { appConfig } from '@/lib/config'

const highlights = [
  'Contratos, clientes e equipamentos em um só painel',
  'Alertas de vencimento e renovação automática',
  'Histórico completo para auditoria e suporte',
]

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (isAuthenticated()) {
    return <Navigate to="/admin" replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    signIn()
    navigate('/admin', { replace: true })
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="bg-brand-950 relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="bg-brand-600/30 pointer-events-none absolute -top-32 -left-24 size-96 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="bg-brand-500/20 pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full blur-3xl"
        />

        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-white">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                <path
                  d="M16 8a5.5 5.5 0 1 0 0 8"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="text-lg font-semibold">{appConfig.name}</span>
          </Link>
        </div>

        <div className="relative max-w-md space-y-8">
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-balance">
              A operação de comodato inteira, sob controle.
            </h1>
            <p className="text-brand-100">
              Entre no painel para acompanhar contratos, devoluções e indicadores da sua equipe.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map((item) => (
              <li key={item} className="text-brand-50 flex items-start gap-3 text-sm">
                <CheckCircle2 className="text-brand-300 mt-0.5 size-4.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-brand-200 relative flex items-center gap-2 text-xs">
          <ShieldCheck className="size-4" />
          Acesso restrito a usuários autorizados
        </p>
      </aside>

      <main className="flex flex-col justify-center bg-slate-50 px-5 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="mt-8 lg:mt-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="size-4" />
              Voltar para o site
            </Link>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-slate-900">
              Entrar no painel
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Use suas credenciais para acessar a área administrativa.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Field
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="voce@empresa.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Field
              label="Senha"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <Button type="submit" size="lg" className="w-full">
              Entrar
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 text-xs leading-relaxed text-slate-500">
            <span className="font-semibold text-slate-700">Ambiente de demonstração:</span> qualquer
            e-mail e senha são aceitos. Substitua por autenticação real antes do lançamento.
          </p>
        </div>
      </main>
    </div>
  )
}
