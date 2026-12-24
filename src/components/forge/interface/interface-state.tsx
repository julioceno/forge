import { Dumbbell, Plus, RotateCcw, TriangleAlert, WifiOff } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import { Button } from '../actions/button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

const icons = { empty: Dumbbell, error: TriangleAlert, offline: WifiOff }

export function InterfaceState({ variant, title, description, action, compact }: {
  variant: keyof typeof icons; title: string; description: string; compact?: boolean; action?: { label: string; onClick: () => void }
}) {
  const Icon = icons[variant]
  const ActionIcon = variant === 'empty' ? Plus : RotateCcw
  return (
    <Card className={twMerge('flex flex-col items-center gap-3 border-control-border p-5 text-center sm:p-6', compact && 'border-0')}>
      <IconTile accent className={twMerge('size-16 sm:size-20 [&_svg]:size-9', compact && 'size-10 sm:size-10 [&_svg]:size-5', variant === 'error' && 'bg-danger-surface text-error')}><Icon aria-hidden="true" /></IconTile>
      <div className="flex-1">
        <p className="text-lg leading-tight font-bold">{title}</p>
        <p className="mx-auto mt-1.5 max-w-64 text-sm text-text-secondary">{description}</p>
      </div>
      {action && <Button className="w-full max-w-xs" icon={<ActionIcon aria-hidden="true" />} onClick={action.onClick}>{action.label}</Button>}
    </Card>
  )
}
