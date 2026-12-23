import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Card } from './card'
import { IconTile } from './icon-tile'

export function MetricCard({
  icon, label, value, detail, positive, horizontal,
}: { icon: ReactNode; label: string; value: string; detail?: ReactNode; positive?: boolean; horizontal?: boolean }) {
  return (
    <Card className={twMerge('flex min-w-0 flex-col gap-2', horizontal && 'flex-row gap-3')}>
      <IconTile accent>{icon}</IconTile>
      <dl className="min-w-0 space-y-0.5">
        <dt className={twMerge('text-sm text-text-secondary', horizontal && 'font-semibold text-text-primary')}>{label}</dt>
        <dd className={twMerge('text-2xl leading-tight font-bold wrap-break-word', horizontal && 'text-3xl', positive && 'text-primary')}>{value}</dd>
        {detail && <dd className="text-xs text-text-secondary">{detail}</dd>}
      </dl>
    </Card>
  )
}
