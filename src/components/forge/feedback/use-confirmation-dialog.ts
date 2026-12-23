import { useEffect, useId, useRef, useState } from 'react'

export function useConfirmationDialog(onConfirm: () => void | Promise<void>) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const busy = useRef(false)
  const id = useId()

  useEffect(() => {
    function syncHistory(event: PopStateEvent) {
      setOpen(event.state?.forgeConfirmation === id)
    }
    window.addEventListener('popstate', syncHistory)
    return () => window.removeEventListener('popstate', syncHistory)
  }, [id])

  function changeOpen(next: boolean) {
    if (next) {
      setFailed(false)
      window.history.pushState({ ...window.history.state, forgeConfirmation: id }, '')
    } else if (window.history.state?.forgeConfirmation === id) window.history.back()
    setOpen(next)
  }

  async function confirm() {
    if (busy.current) return
    busy.current = true
    setPending(true)
    setFailed(false)
    try {
      await onConfirm()
      changeOpen(false)
    } catch {
      setFailed(true)
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  function requestOpen(next: boolean) {
    if (!busy.current) changeOpen(next)
  }

  function show() {
    changeOpen(true)
  }

  return { open, pending, failed, requestOpen, show, confirm }
}
