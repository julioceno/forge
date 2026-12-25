import { Ellipsis, Trash2 } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { useRoutineActions } from '../routine-actions/use-routine-actions'

export function RoutineExerciseMenu({ name, onRemove }: {
  name: string; onRemove: (trigger: HTMLButtonElement | null) => void
}) {
  const { trigger, preserveDialogFocus, requestDelete } = useRoutineActions(onRemove)

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton ref={trigger} variant="ghost" className="size-11 min-h-11 text-text-secondary"
          aria-label={`Ações de ${name}`} icon={<Ellipsis aria-hidden="true" />} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} onCloseAutoFocus={preserveDialogFocus}
          className="z-30 min-w-40 rounded-control border border-control-border bg-surface-elevated p-1 shadow-lg">
          <DropdownMenu.Item onSelect={requestDelete}
            className="tap-control flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-error outline-none data-highlighted:bg-danger-surface">
            <Trash2 aria-hidden="true" size={16} />Remover exercício
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
