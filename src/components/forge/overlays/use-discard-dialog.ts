import { useRef } from 'react'

export function useDiscardDialog(onKeep: () => void) {
  const returnFocus = useRef<HTMLElement | null>(null)

  function changeOpen(next: boolean) {
    if (!next) onKeep()
  }

  function saveFocus() {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }

  function restoreFocus(event: Event) {
    if (returnFocus.current?.isConnected) {
      event.preventDefault()
      returnFocus.current.focus()
    }
  }

  return { changeOpen, saveFocus, restoreFocus }
}
