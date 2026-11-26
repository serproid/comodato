import { ClipboardList, LayoutDashboard, LogOut, Smartphone } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/authContext'
import { Logo } from '@/components/ui/Logo'
import { cn } from '@/lib/cn'

const navItems = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/cadastros', label: 'Cadastros', icon: ClipboardList },
  { to: '/admin/aplicativo', label: 'Aplicativo', icon: Smartphone },
]

const pageTitles: Record<string, string> = {
  '/admin': 'Visão geral',
  '/admin/cadastros': 'Cadastros',
  '/admin/aplicativo': 'Aplicativo',
  '/admin/contratos': 'Contratos',
  '/admin/clientes': 'Clientes',
  '/admin/configuracoes': 'Configurações',
}

function SidebarNav() {
  return (
    <nav className="space-y-1" aria-label="Navegação do painel">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )
          }
        >
          <item.icon className="size-4.5 shrink-0" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isDemo, signOut } = useAuth()
  const title = pageTitles[pathname] ?? 'Painel'

  const displayEmail = user?.email ?? (isDemo ? 'admin@exemplo.com' : '')
  const metadataName =
    typeof user?.user_metadata?.name === 'string' ? (user.user_metadata.name as string) : ''
  const displayName =
    metadataName || (isDemo ? 'Admin demo' : displayEmail.split('@')[0] || 'Admin')
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'AD'

  async function handleSignOut() {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <Logo to="/admin" />
        </div>

        <div className="nice-scroll flex-1 overflow-y-auto p-4">
          <p className="px-3 pb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Operação
          </p>
          <SidebarNav />
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 px-3 py-2">
            <span className="bg-brand-100 text-brand-700 flex size-9 items-center justify-center rounded-full text-sm font-semibold">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{displayName}</p>
              <p className="truncate text-xs text-slate-500">{displayEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="size-4.5" />
            Sair
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <Logo to="/admin" />
              </div>
              <h1 className="hidden text-base font-semibold text-slate-900 lg:block">{title}</h1>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="/"
                className="inline-flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                Ver site
              </a>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="rounded-lg p-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
                aria-label="Sair"
              >
                <LogOut className="size-5" />
              </button>
            </div>
          </div>

          <nav className="nice-scroll flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap',
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
