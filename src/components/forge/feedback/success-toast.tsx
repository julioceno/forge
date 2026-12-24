import { CircleCheck, X } from 'lucide-react'
import { Toast } from 'radix-ui'
import { IconButton } from '../actions/icon-button'
import { IconTile } from '../surfaces/icon-tile'

export function SuccessToast({ title, open, onOpenChange }: {
  title: string; open: boolean; onOpenChange: (open: boolean) => void
}) {
  return (
    <Toast.Provider label="Notificação" duration={4500}>
      <Toast.Root open={open} onOpenChange={onOpenChange}
        className="forge-toast flex items-center gap-3 rounded-panel border border-primary/30 bg-primary-muted p-2.5 shadow-lg data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) motion-safe:data-[swipe=cancel]:transition-transform">
        <IconTile className="bg-forest-dark text-success"><CircleCheck aria-hidden="true" /></IconTile>
        <Toast.Title className="min-w-0 flex-1 text-sm font-bold">{title}</Toast.Title>
        <Toast.Close asChild><IconButton variant="ghost" className="min-h-11 text-text-secondary" aria-label="Fechar aviso de sucesso" icon={<X aria-hidden="true" />} /></Toast.Close>
      </Toast.Root>
      <Toast.Viewport className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto grid max-w-lg list-none" />
    </Toast.Provider>
  )
}
