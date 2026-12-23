import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import { IconButton } from '../actions/icon-button'

type SheetContent = ReactNode | ((finish: () => void, finishThen: (action: () => void) => void) => ReactNode)

type BottomSheetProps = {
  trigger: ReactElement
  title: string
  description?: string
  children: SheetContent
  footer?: SheetContent
  confirmDismiss?: () => boolean
}

const historyKey = 'forgeBottomSheet'

export function BottomSheet({ trigger, title, description, children, footer, confirmDismiss }: BottomSheetProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [offset, setOffset] = useState(0)
  const start = useRef<number | null>(null)
  const closing = useRef(false)
  const openRef = useRef(false)
  const afterClose = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    function onPop(event: PopStateEvent) {
      const nextOpen = event.state?.[historyKey] === id
      if (!nextOpen && openRef.current && !closing.current && confirmDismiss?.() === false) {
        window.history.pushState({ ...event.state, [historyKey]: id }, '')
        return
      }
      closing.current = false
      openRef.current = nextOpen
      setOpen(nextOpen)
      if (!nextOpen && afterClose.current) {
        const action = afterClose.current
        afterClose.current = undefined
        queueMicrotask(action)
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [id, confirmDismiss])

  function changeOpen(next: boolean, completed = false) {
    if (closing.current) return
    if (next) {
      window.history.pushState({ ...window.history.state, [historyKey]: id }, '')
    } else {
      if (!completed && confirmDismiss?.() === false) return
      if (window.history.state?.[historyKey] === id) {
        closing.current = true
        window.history.back()
      }
    }
    openRef.current = next
    setOpen(next)
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (start.current !== null && event.clientY - start.current >= 72) changeOpen(false)
    start.current = null
    setOffset(0)
  }

  const finish = () => changeOpen(false, true)
  function finishThen(action: () => void) {
    if (window.history.state?.[historyKey] === id) {
      afterClose.current = action
      finish()
    } else {
      finish()
      action()
    }
  }
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-cy="sheet-backdrop" className="forge-sheet-overlay fixed inset-0 z-30 bg-black/75" />
        <Dialog.Content
          aria-describedby={description ? `${id}-description` : undefined}
          className="forge-sheet fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[calc(100dvh-max(1rem,env(safe-area-inset-top)))] max-w-xl flex-col overflow-hidden rounded-t-[1.75rem] border border-border bg-surface pb-[env(safe-area-inset-bottom)] outline-none"
          style={{ translate: offset ? `0 ${offset}px` : undefined }}>
          <div data-cy="sheet-handle" aria-hidden="true" className="grid h-7 shrink-0 cursor-grab touch-none place-items-center select-none"
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return
              start.current = event.clientY
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              if (start.current !== null) setOffset(Math.max(0, event.clientY - start.current))
            }}
            onPointerUp={endDrag}
            onLostPointerCapture={() => { start.current = null; setOffset(0) }}>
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
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
