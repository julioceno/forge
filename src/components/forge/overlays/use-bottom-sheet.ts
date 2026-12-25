import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useId, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react'

export type BottomSheetControls = {
  open: () => void
  finishThen: (action: () => void) => void
}

const historyKey = 'forgeBottomSheet'

export function useBottomSheet(confirmDismiss?: () => boolean, controls?: Ref<BottomSheetControls>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const offset = useMotionValue(0)
  const reduced = useReducedMotion()
  const drag = useRef<{ pointer: number; startY: number; lastY: number; lastTime: number; velocity: number } | null>(null)
  const closingHistory = useRef(false)
  const openRef = useRef(false)
  const visualClosed = useRef(true)
  const reopenRequested = useRef(false)
  const mounted = useRef(true)
  const afterClose = useRef<(() => void) | undefined>(undefined)
  const dismiss = useRef(confirmDismiss)
  useEffect(() => { dismiss.current = confirmDismiss }, [confirmDismiss])

  function openSheet() {
    reopenRequested.current = false
    offset.stop()
    offset.set(0)
    visualClosed.current = false
    window.history.pushState({ ...window.history.state, [historyKey]: id }, '')
    openRef.current = true
    setOpen(true)
  }

  function runAfterClose() {
    if (openRef.current || closingHistory.current || !visualClosed.current) return
    const action = afterClose.current
    afterClose.current = undefined
    if (action) {
      reopenRequested.current = false
      queueMicrotask(action)
    } else if (reopenRequested.current) {
      // Do not lose a quick tap on the trigger while Radix is exiting.
      // Reopen after history and focus cleanup, never create a second entry.
      reopenRequested.current = false
      queueMicrotask(() => {
        if (mounted.current && !openRef.current && !closingHistory.current && visualClosed.current) openSheet()
      })
    }
  }

  useEffect(() => {
    mounted.current = true
    function onPop(event: PopStateEvent) {
      const nextOpen = event.state?.[historyKey] === id
      if (!nextOpen && openRef.current && !closingHistory.current && dismiss.current?.() === false) {
        window.history.pushState({ ...event.state, [historyKey]: id }, '')
        return
      }
      closingHistory.current = false
      if (nextOpen) {
        reopenRequested.current = false
        visualClosed.current = false
        offset.stop()
        offset.set(0)
      }
      openRef.current = nextOpen
      setOpen(nextOpen)
      if (!nextOpen) runAfterClose()
    }
    window.addEventListener('popstate', onPop)
    return () => {
      mounted.current = false
      window.removeEventListener('popstate', onPop)
      offset.stop()
    }
  }, [id, offset])

  function changeOpen(next: boolean, completed = false) {
    if (next) {
      if (openRef.current) return false
      if (closingHistory.current || !visualClosed.current) {
        if (!afterClose.current) reopenRequested.current = true
        return true
      }
      openSheet()
      return true
    }
    if (closingHistory.current || !openRef.current) return false
    if (!completed && dismiss.current?.() === false) return false
    if (window.history.state?.[historyKey] === id) {
      closingHistory.current = true
      window.history.back()
    }
    openRef.current = false
    setOpen(false)
    return true
  }

  function resetDrag() {
    drag.current = null
    if (!openRef.current) return
    if (reduced) offset.set(0)
    else animate(offset, 0, { type: 'spring', stiffness: 520, damping: 40, mass: 0.65 })
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !openRef.current) return
    offset.stop()
    drag.current = { pointer: event.pointerId, startY: event.clientY - offset.get(), lastY: event.clientY, lastTime: event.timeStamp, velocity: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    const elapsed = Math.max(1, event.timeStamp - current.lastTime)
    current.velocity = (event.clientY - current.lastY) / elapsed
    current.lastY = event.clientY
    current.lastTime = event.timeStamp
    offset.set(Math.max(0, event.clientY - current.startY))
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    const distance = Math.max(0, event.clientY - current.startY)
    const velocity = event.timeStamp - current.lastTime < 100 ? current.velocity : 0
    offset.set(distance)
    drag.current = null
    if ((distance >= 72 || (distance >= 24 && velocity > 0.55)) && changeOpen(false)) return
    resetDrag()
  }

  function closeAutoFocus() {
    // Radix calls this after its CSS exit animation and focus-scope cleanup.
    // Wait for both that exit and the matching browser history pop, in either order.
    visualClosed.current = true
    offset.stop()
    offset.set(0)
    runAfterClose()
  }

  const finish = () => { changeOpen(false, true) }
  function finishThen(action: () => void) {
    if (!openRef.current || afterClose.current) return
    afterClose.current = action
    if (!changeOpen(false, true)) afterClose.current = undefined
  }

  useImperativeHandle(controls, () => ({ open: () => { changeOpen(true) }, finishThen }))

  return { id, open, offset, changeOpen, startDrag, moveDrag, endDrag, resetDrag, closeAutoFocus, finish, finishThen }
}
