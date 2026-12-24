import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { useRoutineActions } from './use-routine-actions'

const itemClass = 'tap-control flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm outline-none data-highlighted:bg-primary-muted'

export function RoutineActions({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: (trigger: HTMLButtonElement | null) => void }) {
  const { trigger, preserveDialogFocus, requestDelete } = useRoutineActions(onDelete)

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton
          ref={trigger}
          variant="ghost"
          className="text-text-secondary"
          aria-label={`Ações de ${name}`}
          icon={<Ellipsis aria-hidden="true" />}
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          onCloseAutoFocus={preserveDialogFocus}
          className="z-30 min-w-40 rounded-control border border-control-border bg-surface-elevated p-1 shadow-lg"
        >
          <DropdownMenu.Item className={itemClass} onSelect={onEdit}><Pencil aria-hidden="true" size={16} />Editar ficha</DropdownMenu.Item>
          <DropdownMenu.Item
            className={`${itemClass} text-error data-highlighted:bg-danger-surface`}
            onSelect={requestDelete}
          ><Trash2 aria-hidden="true" size={16} />Excluir ficha</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
