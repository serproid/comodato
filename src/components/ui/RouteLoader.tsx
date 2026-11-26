import { Loader2 } from 'lucide-react'

export function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Loader2 className="text-brand-600 size-6 animate-spin" />
    </div>
  )
}
