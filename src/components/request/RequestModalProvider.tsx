import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { RequestModal } from '@/components/request/RequestModal'
import { RequestModalContext } from '@/components/request/requestModalContext'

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
        <RequestModal initialEquipment={state.equipment} onClose={closeRequest} />
      ) : null}
    </RequestModalContext.Provider>
  )
}
