import { useEffect, useRef } from 'react'

const editable = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export function useNativeAppBehavior(enabled: boolean) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled || !root.current) return
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
    const originalViewport = viewport?.content
    if (viewport) viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'

    function preventContextMenu(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.target.closest(editable)) return
      event.preventDefault()
    }
    function preventSafariGesture(event: Event) {
      event.preventDefault()
    }
    document.addEventListener('contextmenu', preventContextMenu)
    document.addEventListener('gesturestart', preventSafariGesture, { passive: false })
    document.addEventListener('gesturechange', preventSafariGesture, { passive: false })

    return () => {
      if (viewport && originalViewport !== undefined) viewport.content = originalViewport
      document.removeEventListener('contextmenu', preventContextMenu)
      document.removeEventListener('gesturestart', preventSafariGesture)
      document.removeEventListener('gesturechange', preventSafariGesture)
    }
  }, [enabled])

  return root
}
