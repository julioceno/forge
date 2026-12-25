import { animate, motionValue, useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

type Row = { id: string; top: number; height: number }
type Drag = {
  pointer: number
  index: number
  startY: number
  listTop: number
  y: number
  target: number
  active: boolean
  rows: Row[]
  scroller: HTMLElement | null
  handle: HTMLButtonElement
}

const spring = { type: 'spring', stiffness: 520, damping: 44, mass: 0.72 } as const

export function useReorderableList(onMove: (from: number, to: number) => void) {
  const list = useRef<HTMLOListElement>(null)
  const drag = useRef<Drag | null>(null)
  const frame = useRef(0)
  const suppressClick = useRef(false)
  const offsets = useRef(new Map<string, MotionValue<number>>())
  const beforeMove = useRef<Map<string, number> | null>(null)
  const [source, setSource] = useState<string>()
  const [expanded, setExpanded] = useState<string>()
  const reduced = useReducedMotion()

  function offsetFor(id: string) {
    let value = offsets.current.get(id)
    if (!value) {
      value = motionValue(0)
      offsets.current.set(id, value)
    }
    return value
  }

  // offsetTop is independent of the transform used for the drag preview.
  function measureRows(): Row[] {
    return Array.from(list.current?.children ?? []).map((element) => {
      const row = element as HTMLLIElement
      return { id: row.dataset.reorderId!, top: row.offsetTop, height: row.offsetHeight }
    })
  }

  function slide(id: string, y: number) {
    const value = offsetFor(id)
    if (reduced) {
      value.stop()
      value.set(y)
    } else animate(value, y, spring)
  }

  // After changing the actual order, preserve every row's visual position
  // against its new layout position, then spring to the final slot.
  useLayoutEffect(() => {
    const rows = measureRows()
    const current = drag.current
    if (current && (current.rows.length !== rows.length ||
      rows.some((row, index) => row.id !== current.rows[index].id || row.height !== current.rows[index].height))) {
      clearDrag()
      snapBack()
    }
    const positions = beforeMove.current
    beforeMove.current = null
    if (positions) {
      for (const row of rows) {
        const value = offsetFor(row.id)
        value.stop()
        value.set(reduced ? 0 : (positions.get(row.id) ?? row.top) - row.top)
        slide(row.id, 0)
      }
    }
    const currentIds = new Set(rows.map(({ id }) => id))
    for (const [id, value] of offsets.current) {
      if (currentIds.has(id)) continue
      value.stop()
      offsets.current.delete(id)
    }
  })

  useEffect(() => {
    const values = offsets.current
    return () => {
      cancelAnimationFrame(frame.current)
      for (const value of values.values()) value.stop()
    }
  }, [])

  function updatePreview(current: Drag) {
    if (!list.current) return
    const { rows, index } = current
    const row = rows[index]
    const first = rows[0]
    const last = rows[rows.length - 1]
    const distance = current.y - current.startY + current.listTop - list.current.getBoundingClientRect().top
    const y = Math.max(first.top - row.top, Math.min(last.top + last.height - row.top - row.height, distance))
    offsetFor(row.id).set(y)

    // Use the moving edge, rather than the translated element's hit target.
    // This also works when the dragged exercise is taller than its neighbours.
    let target = index
    if (y > 0) {
      for (let next = index + 1; next < rows.length; next++) {
        if (row.top + row.height + y >= rows[next].top + rows[next].height / 2) target = next
      }
    } else if (y < 0) {
      for (let next = index - 1; next >= 0; next--) {
        if (row.top + y <= rows[next].top + rows[next].height / 2) target = next
      }
    }
    if (target === current.target) return
    current.target = target
    const gap = rows.length > 1 ? rows[1].top - rows[0].top - rows[0].height : 0
    for (const [position, item] of rows.entries()) {
      if (position === index) continue
      const shift = position > index && position <= target ? -row.height - gap
        : position < index && position >= target ? row.height + gap : 0
      slide(item.id, shift)
    }
  }

  function scrollNearEdge() {
    frame.current = 0
    const current = drag.current
    if (!current?.active || !current.scroller) return
    const { top, bottom } = current.scroller.getBoundingClientRect()
    const edge = 48
    const delta = current.y < top + edge ? -Math.min(14, (top + edge - current.y) / 3)
      : current.y > bottom - edge ? Math.min(14, (current.y - bottom + edge) / 3) : 0
    if (!delta) return
    const previous = current.scroller.scrollTop
    current.scroller.scrollTop += delta
    if (previous === current.scroller.scrollTop) return
    updatePreview(current)
    frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function start(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || !event.isPrimary || drag.current || !list.current) return
    const rows = measureRows()
    if (!rows[index]) return
    suppressClick.current = false
    for (const value of offsets.current.values()) {
      value.stop()
      value.set(0)
    }
    drag.current = {
      pointer: event.pointerId, index, startY: event.clientY, listTop: list.current.getBoundingClientRect().top,
      y: event.clientY, target: index, active: false, rows,
      scroller: event.currentTarget.closest('main'), handle: event.currentTarget,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function track(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (!current.active) {
      if (Math.abs(event.clientY - current.startY) < 8) return
      current.active = true
      suppressClick.current = true
      setSource(current.rows[current.index].id)
    }
    current.y = event.clientY
    updatePreview(current)
    if (!frame.current) frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function clearDrag() {
    const current = drag.current
    drag.current = null
    cancelAnimationFrame(frame.current)
    frame.current = 0
    setSource(undefined)
    if (current?.handle.hasPointerCapture(current.pointer)) current.handle.releasePointerCapture(current.pointer)
  }

  function snapBack() {
    for (const id of offsets.current.keys()) slide(id, 0)
  }

  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    clearDrag()
    snapBack()
  }

  function move(from: number, to: number) {
    if (from === to || drag.current) return
    beforeMove.current = new Map(measureRows().map((row) => [row.id, row.top + offsetFor(row.id).get()]))
    onMove(from, to)
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    track(event)
    clearDrag()
    if (current.active && current.index !== current.target) move(current.index, current.target)
    else if (current.active) snapBack()
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'Escape' || !drag.current) return
    event.preventDefault()
    clearDrag()
    snapBack()
  }

  function toggleControls(event: MouseEvent<HTMLButtonElement>, itemId: string) {
    if (!suppressClick.current || event.detail === 0) {
      setExpanded((current) => current === itemId ? undefined : itemId)
    }
    suppressClick.current = false
  }

  return { list, source, offsetFor, expanded, start, track, finish, cancel, handleKey, move, toggleControls }
}
