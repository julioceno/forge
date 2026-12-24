import type { ReactNode } from 'react'
import { Card } from '../surfaces/card'

export function ChartCard({ title, value, unit, description, filter, children }: {
  title: string; value?: number | string; unit?: string; description?: ReactNode; filter?: ReactNode; children: ReactNode
}) {
  return (
    <Card className="min-w-0 space-y-2 border-0 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h5 className="min-w-0 text-sm font-semibold wrap-anywhere">{title}</h5>
        {filter && <div className="min-w-0 text-xs wrap-anywhere text-text-secondary">{filter}</div>}
      </div>
      {value !== undefined && <p className="text-xl font-bold wrap-anywhere">{value}{unit && <span className="ml-1 text-xs font-semibold">{unit}</span>}</p>}
      {description && <div className="text-xs wrap-anywhere text-text-secondary">{description}</div>}
      {children}
    </Card>
  )
}
