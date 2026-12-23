import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent } from 'react'

type Drag = {
  pointer: number; index: number; startY: number; target: number
  x: number; y: number; scroller: HTMLElement | null
}

export function useReorderableList(onMove: (from: number, to: number) => void) {
  const id = useId()
  const drag = useRef<Drag | null>(null)
  const frame = useRef<number>(0)
  const suppressClick = useRef(false)
  const [target, setTarget] = useState<number>()
  const [source, setSource] = useState<number>()
  const [expanded, setExpanded] = useState<string>()

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function updateTarget(current: Drag) {
    const row = document.elementFromPoint(current.x, current.y)?.closest<HTMLElement>('[data-reorder-index]')
    if (row?.parentElement?.id === id && row.dataset.reorderIndex !== undefined) current.target = Number(row.dataset.reorderIndex)
    setTarget(current.target)
  }

  function scrollNearEdge() {
    frame.current = 0
    const current = drag.current
    if (!current?.scroller) return
    const { top, bottom } = current.scroller.getBoundingClientRect()
    const edge = 38
    const delta = current.y < top + edge ? -8 : current.y > bottom - edge ? 8 : 0
    if (!delta) return
    const previous = current.scroller.scrollTop
    current.scroller.scrollTop += delta
    if (previous === current.scroller.scrollTop) return
    updateTarget(current)
    frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function start(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || !event.isPrimary) return
    suppressClick.current = false
    drag.current = {
      pointer: event.pointerId, index, startY: event.clientY, target: index,
      x: event.clientX, y: event.clientY, scroller: event.currentTarget.closest('main'),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function track(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (!suppressClick.current && Math.abs(event.clientY - current.startY) < 8) return
    suppressClick.current = true
    current.x = event.clientX
    current.y = event.clientY
    setSource(current.index)
    updateTarget(current)
    if (!frame.current) frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function reset() {
    drag.current = null
    cancelAnimationFrame(frame.current)
    frame.current = 0
    setTarget(undefined)
    setSource(undefined)
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    track(event)
    const current = drag.current
    if (current && suppressClick.current && current.index !== current.target) onMove(current.index, current.target)
    reset()
  }

  function toggleControls(event: MouseEvent<HTMLButtonElement>, itemId: string) {
    if (!suppressClick.current || event.detail === 0) {
      setExpanded((current) => current === itemId ? undefined : itemId)
    }
    suppressClick.current = false
  }

  return { id, source, target, expanded, start, track, finish, reset, toggleControls }
}
