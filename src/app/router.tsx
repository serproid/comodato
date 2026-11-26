import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import {
  AdminArea,
  AdminLayout,
  AppPage,
  ClientsPage,
  ContractsPage,
  DashboardPage,
  LoginPage,
  RegistrationsPage,
  SettingsPage,
} from '@/app/lazyPages'
import { RootLayout } from '@/app/RootLayout'
import { RequiresAuth } from '@/components/RequiresAuth'
import { RouteLoader } from '@/components/ui/RouteLoader'
import { LandingPage } from '@/pages/landing/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

function lazyPage(element: ReactNode) {
  return <Suspense fallback={<RouteLoader />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        element: (
          <Suspense fallback={<RouteLoader />}>
            <AdminArea />
          </Suspense>
        ),
        children: [
          { path: '/admin/login', element: lazyPage(<LoginPage />) },
          {
            path: '/admin',
            element: (
              <RequiresAuth>
                <Suspense fallback={<RouteLoader />}>
                  <AdminLayout />
                </Suspense>
              </RequiresAuth>
            ),
            children: [
              { index: true, element: lazyPage(<DashboardPage />) },
              { path: 'cadastros', element: lazyPage(<RegistrationsPage />) },
              { path: 'aplicativo', element: lazyPage(<AppPage />) },
              { path: 'contratos', element: lazyPage(<ContractsPage />) },
              { path: 'clientes', element: lazyPage(<ClientsPage />) },
              { path: 'configuracoes', element: lazyPage(<SettingsPage />) },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
