import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { useId, useRef, useState, type PointerEvent } from 'react'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../actions/icon-button'
import { ExerciseRow, type Exercise } from './exercise-row'

type Drag = { pointer: number; index: number; startY: number; target: number }
type ReorderableProps = {
  exercises: readonly Exercise[]
  onMove: (from: number, to: number) => void
  onOpen: (exercise: Exercise) => void
}

export function ReorderableExercises({ exercises, onMove, onOpen }: ReorderableProps) {
  const id = useId()
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const [target, setTarget] = useState<number>()
  const [expanded, setExpanded] = useState<string>()

  function start(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || !event.isPrimary) return
    suppressClick.current = false
    drag.current = { pointer: event.pointerId, index, startY: event.clientY, target: index }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function track(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (!suppressClick.current && Math.abs(event.clientY - current.startY) < 8) return
    suppressClick.current = true
    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-reorder-index]')
    const next = row?.parentElement?.id === id && row?.dataset.reorderIndex !== undefined ? Number(row.dataset.reorderIndex) : current.target
    current.target = next
    setTarget(next)
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    track(event)
    const current = drag.current
    if (current && suppressClick.current && current.index !== current.target) onMove(current.index, current.target)
    drag.current = null
    setTarget(undefined)
  }

  return (
    <ol id={id} aria-label="Ordem dos exercícios" className="space-y-2">
      {exercises.map((exercise, index) => (
        <li key={exercise.id} data-reorder-index={index}
          className={twMerge('rounded-panel border border-control-border bg-surface p-1', target === index && 'border-primary bg-primary-muted')}>
          <div className="flex min-w-0 items-center">
            <IconButton variant="ghost" className="touch-none text-text-secondary" icon={<GripVertical aria-hidden="true" />}
              aria-label={`Reordenar ${exercise.name}`} aria-expanded={expanded === exercise.id}
              onPointerDown={(event) => start(event, index)} onPointerMove={track} onPointerUp={finish}
              onLostPointerCapture={() => { drag.current = null; setTarget(undefined) }}
              onClick={(event) => {
                if (!suppressClick.current || event.detail === 0) setExpanded(expanded === exercise.id ? undefined : exercise.id)
                suppressClick.current = false
              }} />
            <div className="min-w-0 flex-1"><ExerciseRow exercise={exercise} onOpen={onOpen} inset /></div>
          </div>
          {expanded === exercise.id && <div className="flex gap-1 px-1">
            <IconButton variant="secondary" aria-label={`Subir ${exercise.name}`} icon={<ArrowUp aria-hidden="true" />} disabled={index === 0} onClick={() => onMove(index, index - 1)} />
            <IconButton variant="secondary" aria-label={`Descer ${exercise.name}`} icon={<ArrowDown aria-hidden="true" />} disabled={index === exercises.length - 1} onClick={() => onMove(index, index + 1)} />
          </div>}
        </li>
      ))}
    </ol>
  )
}
