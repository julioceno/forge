import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../actions/icon-button'
import { useReorderableList } from './use-reorderable-list'

export function ReorderableList<Item extends { id: string; name: string }>({ items, onMove, renderRow, className }: {
  items: readonly Item[]
  onMove: (from: number, to: number) => void
  renderRow: (item: Item, index: number, handle: ReactNode) => ReactNode
  className?: string
}) {
  const { id, source, target, expanded, start, track, finish, reset, toggleControls } = useReorderableList(onMove)

  const reduced = useReducedMotion()
  return (
    <ol id={id} aria-label="Ordem dos exercícios" className="space-y-2">
      {items.map((item, index) => (
        <motion.li
          layout={reduced || source !== undefined ? false : "position"}
          transition={{ layout: { type: "spring", stiffness: 450, damping: 39 } }}
          key={item.id}
          data-reorder-index={index}
          className={twMerge('rounded-panel border border-control-border bg-surface p-1 motion-safe:transition-colors',
            className, source === index && 'border-primary/40', target === index && 'border-primary bg-primary-muted')}
        >
          {renderRow(item, index, <IconButton variant="ghost" className="touch-none text-text-secondary" icon={<GripVertical aria-hidden="true" />}
            aria-label={`Reordenar ${item.name}`} aria-expanded={expanded === item.id}
            onPointerDown={(event) => start(event, index)} onPointerMove={track} onPointerUp={finish}
            onPointerCancel={reset} onLostPointerCapture={reset}
            onClick={(event) => toggleControls(event, item.id)} />)}
          {expanded === item.id && <div className="flex gap-1 px-1 pt-1">
            <IconButton
              variant="secondary"
              aria-label={`Subir ${item.name}`}
              icon={<ArrowUp aria-hidden="true" />}
              disabled={index === 0}
              onClick={() => onMove(index, index - 1)}
            />
            <IconButton
              variant="secondary"
              aria-label={`Descer ${item.name}`}
              icon={<ArrowDown aria-hidden="true" />}
              disabled={index === items.length - 1}
              onClick={() => onMove(index, index + 1)}
            />
          </div>}
        </motion.li>
      ))}
    </ol>
  )
}
