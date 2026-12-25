import { animate, motionValue, useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'

type Row = { id: string; element: HTMLLIElement; top: number; height: number }
type Drag = {
  pointer: number
  index: number
  startY: number
  startOffset: number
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
  const settlement = useRef(0)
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
      return { id: row.dataset.reorderId!, element: row, top: row.offsetTop, height: row.offsetHeight }
    })
  }

  // One owner for row transforms. Updating the DOM with each value avoids
  // waiting for a second animation-frame renderer after a React reorder.
  function writeOffset(row: Row, y: number) {
    row.element.style.transform = y === 0 ? '' : `translateY(${y}px)`
  }

  function setOffset(row: Row, y: number) {
    const value = offsetFor(row.id)
    value.stop()
    value.set(y)
    writeOffset(row, y)
  }

  function slide(row: Row, y: number) {
    const value = offsetFor(row.id)
    value.stop()
    if (reduced) {
      setOffset(row, y)
      return
    }
    return animate(value, y, { ...spring, velocity: 0, onUpdate: (offset) => writeOffset(row, offset) })
  }

  function settle(rows = measureRows()) {
    const generation = ++settlement.current
    const animations = rows.map((row) => slide(row, 0))
    // Keep the released row above its neighbours until all reach their slots.
    void Promise.all(animations).then(() => {
      if (generation === settlement.current) setSource(undefined)
    })
  }

  // After changing the actual order, preserve every row's visual position
  // against its new layout position, then spring to the final slot.
  useLayoutEffect(() => {
    const rows = measureRows()
    const current = drag.current
    if (current && (current.rows.length !== rows.length ||
      rows.some((row, index) => row.id !== current.rows[index].id || row.height !== current.rows[index].height))) {
      clearDrag()
      settle()
    }
    const positions = beforeMove.current
    beforeMove.current = null
    if (positions && list.current) {
      const listTop = list.current.getBoundingClientRect().top
      // React has committed the new DOM order. Compensate the layout change
      // synchronously before paint, including any in-flight neighbour spring.
      for (const row of rows) {
        const slot = row.element.getBoundingClientRect().top - listTop - offsetFor(row.id).get()
        setOffset(row, reduced ? 0 : (positions.get(row.id) ?? slot) - slot)
      }
      settle(rows)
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
      settlement.current++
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
    const distance = current.startOffset + current.y - current.startY + current.listTop - list.current.getBoundingClientRect().top
    const y = Math.max(first.top - row.top, Math.min(last.top + last.height - row.top - row.height, distance))
    setOffset(row, y)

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
      slide(item, shift)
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
    settlement.current++
    // A second drag can start while the previous drop is still settling.
    // Freeze the visible offsets rather than jumping to their final slots.
    for (const value of offsets.current.values()) value.stop()
    drag.current = {
      pointer: event.pointerId, index, startY: event.clientY, listTop: list.current.getBoundingClientRect().top,
      startOffset: offsetFor(rows[index].id).get(),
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
      current.target = -1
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
    if (current?.handle.hasPointerCapture(current.pointer)) current.handle.releasePointerCapture(current.pointer)
  }

  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    clearDrag()
    settle()
  }

  function move(from: number, to: number) {
    if (from === to || drag.current || !list.current) return
    const rows = measureRows()
    if (!rows[from] || !rows[to]) return
    const listTop = list.current.getBoundingClientRect().top
    settlement.current++
    for (const value of offsets.current.values()) value.stop()
    beforeMove.current = new Map(rows.map((row) => [row.id, row.element.getBoundingClientRect().top - listTop]))
    setSource(rows[from].id)
    onMove(from, to)
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    track(event)
    clearDrag()
    if (current.active && current.index !== current.target) move(current.index, current.target)
    else settle()
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'Escape' || !drag.current) return
    event.preventDefault()
    clearDrag()
    settle()
  }

  function toggleControls(event: MouseEvent<HTMLButtonElement>, itemId: string) {
    if (!suppressClick.current || event.detail === 0) {
      setExpanded((current) => current === itemId ? undefined : itemId)
    }
    suppressClick.current = false
  }

  return { list, source, expanded, start, track, finish, cancel, handleKey, move, toggleControls }
}
