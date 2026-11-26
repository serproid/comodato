import { UserPlus } from 'lucide-react'
import { useRequestModal } from '@/components/request/requestModalContext'

export function SupportWidget() {
  const { openRequest } = useRequestModal()

  return (
    <button
      type="button"
      onClick={() => openRequest()}
      aria-label="Abrir cadastro do estabelecimento"
      className="bg-wine-900 hover:bg-brand-600 fixed right-4 bottom-5 z-40 flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-white shadow-[0_8px_26px_rgba(0,0,0,0.28)] transition-colors"
    >
      <UserPlus className="size-4" />
      <span className="hidden sm:inline">Quero me cadastrar</span>
      <span className="sm:hidden">Cadastrar</span>
    </button>
  )
}
