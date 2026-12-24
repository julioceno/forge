import { CircleCheck, Trash2 } from 'lucide-react'
import { AlertDialog } from 'radix-ui'
import type { ReactElement, ReactNode } from 'react'
import { Button } from '../actions/button'
import { IconTile } from '../surfaces/icon-tile'
import { useConfirmationDialog } from './use-confirmation-dialog'

type ConfirmationDialogProps = {
  trigger: ReactElement | ((open: () => void) => ReactNode)
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
  errorMessage?: string
  onConfirm: () => void | Promise<void>
  onCloseAutoFocus?: (event: Event) => void
}

export function ConfirmationDialog({
  trigger, title, description, confirmLabel = 'Confirmar', destructive, errorMessage, onConfirm, onCloseAutoFocus,
}: ConfirmationDialogProps) {
  const { open, pending, failed, requestOpen, show, confirm } = useConfirmationDialog(onConfirm)

  const Icon = destructive ? Trash2 : CircleCheck

  return (
    <AlertDialog.Root open={open} onOpenChange={requestOpen}>
      {typeof trigger === 'function' ? trigger(show) : <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>}
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="forge-sheet-overlay fixed inset-0 z-40 bg-black/75" />
        <AlertDialog.Content
          onCloseAutoFocus={onCloseAutoFocus}
          className="forge-dialog fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-panel border border-control-border bg-surface p-5 text-center sm:p-6"
        >
          <IconTile
            accent
            className={`mx-auto size-16 [&_svg]:size-9 ${destructive ? 'bg-danger-surface text-error' : ''}`}
          >
            <Icon aria-hidden="true" />
          </IconTile>
          <AlertDialog.Title className="mt-4 text-2xl font-bold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mx-auto mt-2 max-w-xs text-sm text-text-secondary">{description}</AlertDialog.Description>
          {failed && <p role="alert" className="mt-3 text-sm text-error">{errorMessage ?? 'Não foi possível concluir. Tente novamente.'}</p>}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <AlertDialog.Cancel asChild><Button variant="secondary" disabled={pending}>Cancelar</Button></AlertDialog.Cancel>
            <Button
              variant={destructive ? 'destructive' : 'primary'}
              loading={pending}
              loadingLabel="Aguarde…"
              onClick={() => void confirm()}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
