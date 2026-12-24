import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Card } from './card'
import { IconTile } from './icon-tile'

export function MetricCard({
  icon, label, value, detail, positive, horizontal, compact, unit,
}: { icon: ReactNode; label: string; value: number | string; detail?: ReactNode; positive?: boolean; horizontal?: boolean; compact?: boolean; unit?: string }) {
  return (
    <Card className={twMerge('flex min-w-0 flex-col gap-2', horizontal && 'flex-row gap-3', compact && 'gap-1.5 border-0 p-3')}>
      <IconTile accent={!compact} className={compact ? 'size-4 bg-transparent text-text-secondary [&_svg]:size-4' : undefined}>{icon}</IconTile>
      <dl className="min-w-0 space-y-0.5">
        <dt className={twMerge('text-sm text-text-secondary', horizontal && 'font-semibold text-text-primary')}>{label}</dt>
        <dd className={twMerge('text-2xl leading-tight font-bold wrap-break-word', horizontal && 'text-3xl', positive && 'text-primary', compact && 'text-xl')}>{value}{unit && <span className="ml-1 text-xs">{unit}</span>}</dd>
        {detail && <dd className="text-xs wrap-anywhere text-text-secondary">{detail}</dd>}
      </dl>
    </Card>
  )
}
