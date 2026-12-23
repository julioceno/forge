import { CircleCheck, Trash2 } from 'lucide-react'
import { AlertDialog } from 'radix-ui'
import { useEffect, useId, useState, type ReactElement } from 'react'
import { Button } from '../actions/button'
import { IconTile } from '../surfaces/icon-tile'

type ConfirmationDialogProps = {
  trigger: ReactElement
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
  onConfirm: () => void
}

export function ConfirmationDialog({
  trigger, title, description, confirmLabel = 'Confirmar', destructive, onConfirm,
}: ConfirmationDialogProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const Icon = destructive ? Trash2 : CircleCheck

  useEffect(() => {
    function syncHistory(event: PopStateEvent) {
      setOpen(event.state?.forgeConfirmation === id)
    }
    window.addEventListener('popstate', syncHistory)
    return () => window.removeEventListener('popstate', syncHistory)
  }, [id])

  function changeOpen(next: boolean) {
    if (next) window.history.pushState({ ...window.history.state, forgeConfirmation: id }, '')
    else if (window.history.state?.forgeConfirmation === id) window.history.back()
    setOpen(next)
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={changeOpen}>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="forge-sheet-overlay fixed inset-0 z-40 bg-black/75" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-panel border border-control-border bg-surface p-5 text-center sm:p-6">
          <IconTile accent className={`mx-auto size-16 [&_svg]:size-9 ${destructive ? 'bg-danger-surface text-error' : ''}`}><Icon aria-hidden="true" /></IconTile>
          <AlertDialog.Title className="mt-4 text-2xl font-bold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mx-auto mt-2 max-w-xs text-sm text-text-secondary">{description}</AlertDialog.Description>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <AlertDialog.Cancel asChild><Button variant="secondary">Cancelar</Button></AlertDialog.Cancel>
            <AlertDialog.Action asChild><Button variant={destructive ? 'destructive' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button></AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
