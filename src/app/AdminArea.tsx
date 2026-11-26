import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { AuthProvider } from '@/app/AuthProvider'
import { RouteLoader } from '@/components/ui/RouteLoader'

export function AdminArea() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteLoader />}>
        <Outlet />
      </Suspense>
    </AuthProvider>
  )
}
