import { lazy } from 'react'

export const AdminArea = lazy(() =>
  import('@/app/AdminArea').then((module) => ({ default: module.AdminArea })),
)

export const AdminLayout = lazy(() =>
  import('@/components/layout/AdminLayout').then((module) => ({ default: module.AdminLayout })),
)

export const LoginPage = lazy(() =>
  import('@/pages/admin/LoginPage').then((module) => ({ default: module.LoginPage })),
)

export const DashboardPage = lazy(() =>
  import('@/pages/admin/DashboardPage').then((module) => ({ default: module.DashboardPage })),
)

export const RegistrationsPage = lazy(() =>
  import('@/pages/admin/RegistrationsPage').then((module) => ({
    default: module.RegistrationsPage,
  })),
)

export const AppPage = lazy(() =>
  import('@/pages/admin/AppPage').then((module) => ({ default: module.AppPage })),
)

export const ContractsPage = lazy(() =>
  import('@/pages/admin/ContractsPage').then((module) => ({ default: module.ContractsPage })),
)

export const ClientsPage = lazy(() =>
  import('@/pages/admin/ClientsPage').then((module) => ({ default: module.ClientsPage })),
)

export const SettingsPage = lazy(() =>
  import('@/pages/admin/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)
