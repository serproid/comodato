import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '@/app/RootLayout'
import { RequiresAuth } from '@/components/RequiresAuth'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { AppPage } from '@/pages/admin/AppPage'
import { ClientsPage } from '@/pages/admin/ClientsPage'
import { ContractsPage } from '@/pages/admin/ContractsPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { LoginPage } from '@/pages/admin/LoginPage'
import { RegistrationsPage } from '@/pages/admin/RegistrationsPage'
import { SettingsPage } from '@/pages/admin/SettingsPage'
import { LandingPage } from '@/pages/landing/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/admin/login', element: <LoginPage /> },
      {
        path: '/admin',
        element: (
          <RequiresAuth>
            <AdminLayout />
          </RequiresAuth>
        ),
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'cadastros', element: <RegistrationsPage /> },
          { path: 'aplicativo', element: <AppPage /> },
          { path: 'contratos', element: <ContractsPage /> },
          { path: 'clientes', element: <ClientsPage /> },
          { path: 'configuracoes', element: <SettingsPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
