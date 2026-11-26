import {
  ArrowRight,
  BarChart3,
  BellRing,
  Boxes,
  CalendarClock,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Container } from '@/components/ui/Container'

const features = [
  {
    icon: FileText,
    title: 'Contratos organizados',
    description:
      'Centralize contratos de comodato com prazos, responsáveis e histórico completo de cada acordo.',
  },
  {
    icon: Boxes,
    title: 'Controle de equipamentos',
    description:
      'Saiba exatamente o que está em comodato, com quem está e quando precisa voltar para o estoque.',
  },
  {
    icon: CalendarClock,
    title: 'Vencimentos no radar',
    description:
      'Alertas automáticos de renovações e devoluções para nunca perder uma data importante.',
  },
  {
    icon: Users,
    title: 'Clientes em um só lugar',
    description:
      'Cadastro, documentos e contratos vinculados por cliente, com busca rápida e sem planilhas.',
  },
  {
    icon: BarChart3,
    title: 'Indicadores claros',
    description:
      'Acompanhe contratos ativos, devoluções pendentes e o crescimento da operação em tempo real.',
  },
  {
    icon: ShieldCheck,
    title: 'Segurança e rastreio',
    description:
      'Permissões por usuário e registro das ações para manter toda a operação auditável.',
  },
]

const steps = [
  {
    title: 'Cadastre clientes e equipamentos',
    description:
      'Importe sua base atual ou comece do zero. Cada item comodatado fica vinculado ao seu contrato.',
  },
  {
    title: 'Gere e acompanhe contratos',
    description:
      'Crie contratos em poucos cliques, defina prazos e acompanhe status de cada comodato.',
  },
  {
    title: 'Receba alertas e renove',
    description:
      'O sistema avisa antes do vencimento para você renovar, cobrar devolução ou encerrar com segurança.',
  },
]

export function LandingPage() {
  return (
    <div className="bg-white">
      <SiteHeader />

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="bg-brand-100/70 pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full blur-3xl"
          />
          <Container className="relative grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
            <div className="space-y-7">
              <span className="border-brand-200 bg-brand-50 text-brand-700 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
                <CheckCircle2 className="size-3.5" />
                Gestão de comodato sem planilhas
              </span>

              <h1 className="text-4xl font-semibold tracking-tight text-balance text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
                Controle cada contrato de comodato em um só lugar
              </h1>

              <p className="max-w-xl text-lg leading-relaxed text-slate-600">
                Do cadastro do cliente à devolução do equipamento: acompanhe prazos, responsáveis e
                renovações com uma operação simples, segura e auditável.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link to="/admin/login" className={buttonStyles({ size: 'lg' })}>
                  Acessar o painel
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href="#como-funciona"
                  className={buttonStyles({ size: 'lg', variant: 'outline' })}
                >
                  Ver como funciona
                </a>
              </div>

              <dl className="grid max-w-lg grid-cols-3 gap-6 pt-4">
                {[
                  { value: '1.200+', label: 'contratos gerenciados' },
                  { value: '98%', label: 'devoluções no prazo' },
                  { value: '24/7', label: 'visão da operação' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-2xl font-semibold text-slate-900">{stat.value}</dt>
                    <dd className="mt-1 text-xs leading-snug text-slate-500">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative lg:justify-self-end">
              <div className="from-brand-200/40 absolute -inset-4 rounded-[2rem] bg-gradient-to-br to-transparent blur-2xl" />
              <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Contrato #2041</p>
                    <p className="text-sm font-semibold text-slate-900">Notebook Dell Latitude</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Ativo
                  </span>
                </div>

                <div className="space-y-4 py-5">
                  {[
                    { label: 'Cliente', value: 'Transportes Almeida' },
                    { label: 'Início', value: '12/03/2026' },
                    { label: 'Devolução prevista', value: '12/03/2027' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{row.label}</span>
                      <span className="font-medium text-slate-900">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Tempo de contrato</span>
                    <span className="font-medium text-slate-900">8 de 12 meses</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="bg-brand-600 h-full w-2/3 rounded-full" />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                  <BellRing className="size-4 shrink-0" />
                  Renovação automática em 30 dias
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section className="border-y border-slate-200 bg-slate-50">
          <Container className="flex flex-col items-center gap-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="text-sm font-medium text-slate-600">
              Feito para locadoras, assistências técnicas, indústrias e qualquer operação de
              comodato.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-400">
              <span>Locadoras</span>
              <span>Assistências</span>
              <span>Indústrias</span>
              <span>Franquias</span>
            </div>
          </Container>
        </section>

        <section id="recursos" className="scroll-mt-20 py-20">
          <Container>
            <div className="max-w-2xl">
              <p className="text-brand-600 text-sm font-semibold">Recursos</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance text-slate-900 sm:text-4xl">
                Tudo o que a sua operação de comodato precisa
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">
                Substitua planilhas e mensagens soltas por um fluxo único, rastreável e fácil de
                usar pelo time inteiro.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="bg-brand-50 text-brand-600 flex size-11 items-center justify-center rounded-xl">
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section
          id="como-funciona"
          className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-20"
        >
          <Container>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-brand-600 text-sm font-semibold">Como funciona</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance text-slate-900 sm:text-4xl">
                Comece a organizar em três passos
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">
                Uma implantação enxuta, sem burocracia e pensada para quem já tem uma operação
                rodando.
              </p>
            </div>

            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="bg-brand-600 flex size-10 items-center justify-center rounded-full text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section className="py-20">
          <Container>
            <div className="bg-brand-950 relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
              <div
                aria-hidden="true"
                className="bg-brand-600/40 pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full blur-3xl"
              />
              <div className="relative mx-auto max-w-2xl space-y-6">
                <h2 className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
                  Pronto para tirar o comodato das planilhas?
                </h2>
                <p className="text-brand-100 text-lg leading-relaxed">
                  Acesse o painel de demonstração e veja como é gerenciar contratos, clientes e
                  devoluções sem perder nenhuma data.
                </p>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    to="/admin/login"
                    className={buttonStyles({
                      size: 'lg',
                      className: 'text-brand-700 hover:bg-brand-50 bg-white',
                    })}
                  >
                    Entrar no painel
                    <ArrowRight className="size-4" />
                  </Link>
                  <a
                    href="mailto:contato@exemplo.com"
                    className={buttonStyles({
                      size: 'lg',
                      variant: 'ghost',
                      className: 'text-brand-100 hover:bg-white/10 hover:text-white',
                    })}
                  >
                    Falar com especialista
                  </a>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
