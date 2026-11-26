import { Download, Link2, Smartphone } from 'lucide-react'
import { AppDownloadCard } from '@/components/admin/AppDownloadCard'
import { Card } from '@/components/ui/Card'

const steps = [
  {
    icon: Link2,
    title: '1. Escolha o destino',
    description:
      'Use um link da App Store, Play Store ou qualquer URL. Também é possível enviar o APK.',
  },
  {
    icon: Smartphone,
    title: '2. Cliente aprovado',
    description: 'O botão “Baixar o aplicativo oficial” aparece na tela de cadastro aprovado.',
  },
  {
    icon: Download,
    title: '3. Download seguro',
    description:
      'Links externos abrem direto; APKs usam URL assinada pela Edge Function do Supabase.',
  },
]

export function AppPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Aplicativo</h2>
        <p className="mt-1 text-sm text-slate-600">
          Defina o link ou o arquivo que o cliente recebe para finalizar o cadastro e fazer pedidos.
        </p>
      </div>

      <AppDownloadCard />

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-slate-900">Como funciona</h3>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title} className="rounded-xl bg-slate-50 p-4">
              <span className="text-brand-600 flex size-9 items-center justify-center rounded-lg bg-white ring-1 ring-slate-200">
                <step.icon className="size-4" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-900">{step.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{step.description}</p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}
