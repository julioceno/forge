import { useRef } from 'react'

export function useRoutineActions(onDelete: (trigger: HTMLButtonElement | null) => void) {
  const openingDialog = useRef(false)
  const trigger = useRef<HTMLButtonElement>(null)

  function preserveDialogFocus(event: Event) {
    if (openingDialog.current) {
      event.preventDefault()
      openingDialog.current = false
    }
  }

  function requestDelete() {
    openingDialog.current = true
    onDelete(trigger.current)
  }

  return { trigger, preserveDialogFocus, requestDelete }
}
