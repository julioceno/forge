import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { type ReactNode } from 'react'
import { motion } from 'motion/react'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../actions/icon-button'
import { useReorderableList } from './use-reorderable-list'

export function ReorderableList<Item extends { id: string; name: string }>({ items, onMove, renderRow, className }: {
  items: readonly Item[]
  onMove: (from: number, to: number) => void
  renderRow: (item: Item, index: number, handle: ReactNode) => ReactNode
  className?: string
}) {
  const { list, source, offsetFor, expanded, start, track, finish, cancel, handleKey, move, toggleControls } = useReorderableList(onMove)

  return (
    <ol ref={list} aria-label="Ordem dos exercícios" className="relative isolate space-y-2">
      {items.map((item, index) => (
        <motion.li
          key={item.id}
          data-reorder-id={item.id}
          data-reorder-index={index}
          data-reorder-dragging={source === item.id ? 'true' : undefined}
          style={{ y: offsetFor(item.id), zIndex: source === item.id ? 1 : undefined }}
          className={twMerge('relative rounded-panel border border-control-border bg-surface p-1 motion-safe:transition-colors',
            className, source === item.id && 'border-primary bg-surface-elevated shadow-lg shadow-black/40')}
        >
          {renderRow(item, index, <IconButton variant="ghost" className={twMerge('touch-none text-text-secondary', source === item.id ? 'cursor-grabbing' : 'cursor-grab')}
            style={{ touchAction: 'none' }} icon={<GripVertical aria-hidden="true" />}
            aria-label={`Reordenar ${item.name}`} aria-expanded={expanded === item.id}
            onPointerDown={(event) => start(event, index)} onPointerMove={track} onPointerUp={finish}
            onPointerCancel={cancel} onLostPointerCapture={cancel} onKeyDown={handleKey}
            onClick={(event) => toggleControls(event, item.id)} />)}
          {expanded === item.id && <div className="flex gap-1 px-1 pt-1">
            <IconButton
              variant="secondary"
              aria-label={`Subir ${item.name}`}
              icon={<ArrowUp aria-hidden="true" />}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            />
            <IconButton
              variant="secondary"
              aria-label={`Descer ${item.name}`}
              icon={<ArrowDown aria-hidden="true" />}
              disabled={index === items.length - 1}
              onClick={() => move(index, index + 1)}
            />
          </div>}
        </motion.li>
      ))}
    </ol>
  )
}
