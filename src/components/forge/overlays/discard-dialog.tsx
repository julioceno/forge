import { AlertDialog } from 'radix-ui'
import { Button } from '../actions/button'
import { useDiscardDialog } from './use-discard-dialog'

export function DiscardDialog({ open, onKeep, onDiscard, saving, description }: {
  open: boolean; onKeep: () => void; onDiscard: () => void; saving: boolean; description: string
}) {
  const { changeOpen, saveFocus, restoreFocus } = useDiscardDialog(onKeep)

  return (
    <AlertDialog.Root open={open} onOpenChange={changeOpen}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="forge-sheet-overlay fixed inset-0 z-40 bg-black/75" />
        <AlertDialog.Content
          onOpenAutoFocus={saveFocus}
          onCloseAutoFocus={restoreFocus}
          className="forge-dialog fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-panel border border-control-border bg-surface p-5"
        >
          <AlertDialog.Title className="text-xl font-bold">Descartar alterações?</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-text-secondary">
            {description}
          </AlertDialog.Description>
          <div className="mt-5 grid gap-2 min-[390px]:grid-cols-2">
            <AlertDialog.Cancel asChild><Button variant="secondary">Continuar editando</Button></AlertDialog.Cancel>
            <Button variant="destructive" disabled={saving} onClick={onDiscard}>Descartar</Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
