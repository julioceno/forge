import { Check, CircleAlert, Ellipsis, Pencil, Square, X } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useEffect, useRef } from 'react'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../actions/icon-button'
import { Stepper } from '../fields/stepper'
import { Card } from '../surfaces/card'

export type SetState = 'pending' | 'editing' | 'complete' | 'error'
export type SetValues = { weight: number; reps: number }

type SetRowProps = {
  number: number
  values: SetValues
  state: SetState
  compact?: boolean
  onToggle: () => void
  onEdit: () => void
  onChange: (values: SetValues) => void
  onSave: () => void
  onCancel: () => void
}

const states = {
  pending: { icon: Square, style: '', action: 'Concluir série' },
  editing: { icon: Pencil, style: 'border-primary ring-1 ring-primary', action: 'Editar série' },
  complete: { icon: Check, style: 'border-primary/30 bg-primary-muted/60', action: 'Reabrir série' },
  error: { icon: CircleAlert, style: 'border-error ring-1 ring-error', action: 'Tentar salvar série novamente' },
}

export function SetRow({ number, values, state, compact, onToggle, onEdit, onChange, onSave, onCancel }: SetRowProps) {
  const row = useRef<HTMLDivElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const focusAfterChange = useRef(false)
  const { icon: Icon, style, action } = states[state]
  const editing = state === 'editing'
  const controlSize = compact ? 'size-11 min-h-11' : ''
  const toggleColor = state === 'complete' ? 'border-primary/20 bg-primary-muted text-primary' : state === 'error' ? 'border-error/20 bg-danger-surface text-error' : ''

  useEffect(() => {
    if (!focusAfterChange.current) return
    focusAfterChange.current = false
    if (editing) row.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
    else editButton.current?.focus({ preventScroll: true })
  }, [editing])

  function changeEditing(action: () => void) {
    focusAfterChange.current = true
    action()
  }

  return (
    <Card ref={row} role="group" aria-label={`Série ${number}`} className={twMerge(
      'flex flex-wrap items-center gap-1.5 border-control-border p-2', !compact && 'sm:gap-3 sm:p-3', style,
    )}>
      <span className={twMerge('tap-control shrink-0 rounded-xl bg-surface-elevated px-2 py-2 text-xs font-bold sm:px-2.5 sm:text-sm', compact && 'text-xs')}>Série {number}</span>
      <div className={twMerge('flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:gap-3', editing && 'basis-56')}>
        {editing ? <>
          <Stepper label={`Carga da série ${number}`} value={values.weight} inline unit="kg" step={2.5} onChange={(weight) => onChange({ ...values, weight })} />
          <Stepper label={`Repetições da série ${number}`} value={values.reps} inline unit="reps" min={1} onChange={(reps) => onChange({ ...values, reps })} />
        </> : <>
          <span className="border-l border-control-border pl-1.5 text-xs whitespace-nowrap sm:pl-2 sm:text-sm"><strong>{values.weight.toLocaleString('pt-BR')}</strong> kg</span>
          <span className="border-l border-control-border pl-1.5 text-xs whitespace-nowrap sm:pl-2 sm:text-sm"><strong>{values.reps}</strong> reps</span>
        </>}
      </div>
      <div className="ml-auto flex gap-1.5">
        {editing ? <>
          <IconButton variant="primary" className={controlSize} icon={<Check aria-hidden="true" />} aria-label={`Salvar série ${number}`} onClick={() => changeEditing(onSave)} />
          <IconButton variant="secondary" className={controlSize} icon={<X aria-hidden="true" />} aria-label={`Cancelar edição da série ${number}`} onClick={() => changeEditing(onCancel)} />
        </> : <>
          <IconButton variant="secondary" className={twMerge(controlSize, toggleColor)} icon={<Icon aria-hidden="true" />}
            aria-label={`${action} ${number}`} onClick={onToggle} />
          <IconButton ref={editButton} variant="secondary" className={controlSize} icon={<Pencil aria-hidden="true" />} aria-label={`Editar série ${number}`} onClick={() => changeEditing(onEdit)} />
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild><IconButton variant="secondary" className={controlSize} icon={<Ellipsis aria-hidden="true" />} aria-label={`Mais ações da série ${number}`} /></DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={6} className="z-40 grid min-w-40 rounded-control border border-control-border bg-surface-elevated p-1 text-sm shadow-lg">
                <DropdownMenu.Item className="tap-control grid min-h-11 cursor-pointer items-center rounded-lg px-3 outline-none data-highlighted:bg-primary-muted" onSelect={onToggle}>{action}</DropdownMenu.Item>
                <DropdownMenu.Item className="tap-control grid min-h-11 cursor-pointer items-center rounded-lg px-3 outline-none data-highlighted:bg-primary-muted" onSelect={() => changeEditing(onEdit)}>Editar série</DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </>}
      </div>
    </Card>
  )
}
