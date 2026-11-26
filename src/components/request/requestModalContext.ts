import { createContext, useContext } from 'react'

export type RequestModalContextValue = {
  openRequest: (equipment?: string) => void
}

export const RequestModalContext = createContext<RequestModalContextValue | null>(null)

export function useRequestModal() {
  const context = useContext(RequestModalContext)

  if (!context) {
    throw new Error('useRequestModal deve ser usado dentro de RequestModalProvider')
  }

  return context
}
