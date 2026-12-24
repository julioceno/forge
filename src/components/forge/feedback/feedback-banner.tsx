import { CircleAlert, CircleCheck, WifiOff, X } from 'lucide-react'
import { Button } from '../actions/button'
import { IconButton } from '../actions/icon-button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

const variants = {
  success: { Icon: CircleCheck, card: 'border-primary/25 bg-primary-muted', tile: 'bg-forest-dark text-success' },
  error: { Icon: CircleAlert, card: 'border-error/35 bg-danger-surface', tile: 'bg-error/15 text-error' },
  offline: { Icon: WifiOff, card: 'border-control-border bg-surface-elevated', tile: 'bg-border text-text-secondary' },
}

type FeedbackBannerProps = {
  title: string
  description?: string
  variant: keyof typeof variants
  action?: { label: string; onClick: () => void; loading?: boolean }
  onClose?: () => void
}

export function FeedbackBanner({ title, description, variant, action, onClose }: FeedbackBannerProps) {
  const { Icon, card, tile } = variants[variant]
  return (
    <Card className={`forge-local-enter flex flex-wrap items-center gap-3 ${card}`}>
      <IconTile className={tile}><Icon aria-hidden="true" /></IconTile>
      <div role={variant === 'error' ? 'alert' : 'status'} className="min-w-[9rem] flex-1">
        <p className="font-bold">{title}</p>
        {description && <p className="mt-0.5 text-sm text-text-secondary">{description}</p>}
      </div>
      {action && <Button variant="secondary" className={`min-h-11 bg-transparent ${variant === 'error' ? 'border-error' : 'border-primary text-primary'}`}
        loading={action.loading} loadingLabel="Tentando…" onClick={action.onClick}>{action.label}</Button>}
      {onClose && <IconButton variant="ghost" className="size-11 min-h-11 text-text-secondary" icon={<X aria-hidden="true" />} aria-label={`Dispensar: ${title}`} onClick={onClose} />}
    </Card>
  )
}
