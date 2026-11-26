import { lazy, Suspense, useCallback, useMemo, useState, type ReactNode } from 'react'
import { RequestModalContext } from '@/components/request/requestModalContext'

const RequestModal = lazy(() =>
  import('@/components/request/RequestModal').then((module) => ({
    default: module.RequestModal,
  })),
)

export function RequestModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; equipment?: string }>({ open: false })

  const openRequest = useCallback((equipment?: string) => {
    setState({ open: true, equipment })
  }, [])

  const closeRequest = useCallback(() => {
    setState((current) => ({ ...current, open: false }))
  }, [])

  const value = useMemo(() => ({ openRequest }), [openRequest])

  return (
    <RequestModalContext.Provider value={value}>
      {children}
      {state.open ? (
        <Suspense fallback={null}>
          <RequestModal initialEquipment={state.equipment} onClose={closeRequest} />
        </Suspense>
      ) : null}
    </RequestModalContext.Provider>
  )
}
