import { AlertDialog } from 'radix-ui'
import { useRef } from 'react'
import { Button } from '../../components/forge/actions/button'

export function DiscardExerciseDialog({ open, onKeep, onDiscard, saving }: {
  open: boolean; onKeep: () => void; onDiscard: () => void; saving: boolean
}) {
  const returnFocus = useRef<HTMLElement | null>(null)

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => { if (!next) onKeep() }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/75" />
        <AlertDialog.Content
          onOpenAutoFocus={() => {
            returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          }}
          onCloseAutoFocus={(event) => {
            if (returnFocus.current?.isConnected) {
              event.preventDefault()
              returnFocus.current.focus()
            }
          }}
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-panel border border-control-border bg-surface p-5">
          <AlertDialog.Title className="text-xl font-bold">Descartar alterações?</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-text-secondary">
            Os dados deste exercício ainda não foram salvos.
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
