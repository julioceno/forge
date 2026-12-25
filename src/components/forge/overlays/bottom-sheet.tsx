import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { motion } from 'motion/react'
import type { ReactElement, ReactNode, Ref } from 'react'
import { useBottomSheet, type BottomSheetControls } from './use-bottom-sheet'
import { useSheetKeyboard } from './use-sheet-keyboard'
import { IconButton } from '../actions/icon-button'

type SheetContent = ReactNode | ((finish: () => void, finishThen: (action: () => void) => void) => ReactNode)

type BottomSheetProps = {
  trigger?: ReactElement
  ref?: Ref<BottomSheetControls>
  title: string
  description?: string
  children: SheetContent
  footer?: SheetContent
  confirmDismiss?: () => boolean
  onCloseAutoFocus?: (event: Event) => void
  fitKeyboard?: boolean
}

export function BottomSheet({ trigger, ref, title, description, children, footer, confirmDismiss, onCloseAutoFocus, fitKeyboard = false }: BottomSheetProps) {
  const { id, open, offset, changeOpen, startDrag, moveDrag, endDrag, resetDrag, closeAutoFocus, finish, finishThen } = useBottomSheet(confirmDismiss, ref)
  const viewport = useSheetKeyboard(fitKeyboard)
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay data-cy="sheet-backdrop" className="forge-sheet-overlay fixed inset-0 z-30 bg-black/75" />
        <Dialog.Content asChild onCloseAutoFocus={(event) => { closeAutoFocus(); onCloseAutoFocus?.(event) }} aria-describedby={description ? `${id}-description` : undefined}>
          <motion.div
            className="forge-sheet fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[calc(100dvh-max(1rem,env(safe-area-inset-top)))] max-w-xl flex-col overflow-hidden rounded-t-[1.75rem] border border-border bg-surface pb-[env(safe-area-inset-bottom)] outline-none"
            style={{ ...viewport, y: offset }}>
            <div data-cy="sheet-handle" aria-hidden="true" className="grid h-7 shrink-0 cursor-grab touch-none place-items-center select-none"
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={resetDrag}
              onLostPointerCapture={resetDrag}>
              <span className="h-1.5 w-12 rounded-full bg-text-secondary" />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-3 sm:px-5">
              <div className="min-w-0">
                <Dialog.Title className="text-lg leading-tight font-bold">{title}</Dialog.Title>
                {description && <Dialog.Description id={`${id}-description`} className="mt-1 text-sm text-text-secondary">{description}</Dialog.Description>}
              </div>
              <Dialog.Close asChild>
                <IconButton variant="secondary" className="size-11 min-h-11 rounded-full border-transparent bg-border" aria-label="Fechar" icon={<X aria-hidden="true" />} />
              </Dialog.Close>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pt-0.5 pb-4 sm:px-5">
              {typeof children === 'function' ? children(finish, finishThen) : children}
            </div>
            {footer && <div className="shrink-0 border-t border-border px-4 pt-3 pb-4 sm:px-5">
              {typeof footer === 'function' ? footer(finish, finishThen) : footer}
            </div>}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
