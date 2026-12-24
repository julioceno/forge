import { useEffect, useRef, useState } from 'react'

const checkInterval = 15 * 60 * 1000

export function usePwaUpdate(enabled: boolean, blocked: boolean, screenKey: string) {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [applying, setApplying] = useState(false)
  const lastCheck = useRef(0)
  const applyingRef = useRef(false)

  useEffect(() => { setDismissed(false) }, [screenKey])

  useEffect(() => {
    if (!enabled || !('serviceWorker' in navigator)) return
    let active = true
    let registration: ServiceWorkerRegistration | undefined
    let installing: ServiceWorker | null = null
    let watching = false

    function showWaiting() {
      if (active) setWaiting(registration?.waiting ?? null)
    }
    function watchInstalling() {
      installing?.removeEventListener('statechange', showWaiting)
      installing = registration?.installing ?? null
      installing?.addEventListener('statechange', showWaiting)
    }
    async function check() {
      try {
        registration = await navigator.serviceWorker.ready
        if (!active) return
        if (!watching) {
          registration.addEventListener('updatefound', watchInstalling)
          watchInstalling()
          watching = true
        }
        showWaiting()
        if (Date.now() - lastCheck.current >= checkInterval && navigator.onLine) {
          lastCheck.current = Date.now()
          await registration.update()
          showWaiting()
        }
      } catch {
        if (active) setWaiting(null)
      }
    }
    function onVisible() {
      if (document.visibilityState === 'visible') void check()
    }
    void check()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisible)
      registration?.removeEventListener('updatefound', watchInstalling)
      installing?.removeEventListener('statechange', showWaiting)
    }
  }, [enabled])

  function dismiss() { setDismissed(true) }
  function requestUpdate() {
    if (!waiting || blocked || applyingRef.current) return
    applyingRef.current = true
    setApplying(true)
  }
  function applyAfterExit() {
    if (!applyingRef.current || !waiting) return
    let activated = false
    const timeout = window.setTimeout(() => {
      if (activated) return
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      applyingRef.current = false
      setApplying(false)
      setDismissed(false)
      setWaiting(waiting)
    }, 12000)
    function onControllerChange() {
      activated = true
      window.clearTimeout(timeout)
      window.location.reload()
    }
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange, { once: true })
    try {
      waiting.postMessage({ type: 'SKIP_WAITING' })
    } catch {
      window.clearTimeout(timeout)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      applyingRef.current = false
      setApplying(false)
      setDismissed(false)
    }
  }

  return { 
    visible: Boolean(waiting) && !blocked && !dismissed && !applying, 
    applying, 
    dismiss, 
    requestUpdate, 
    applyAfterExit 
  }
}
