import type { ReactNode } from 'react'

export function ChartTooltip({ label, value, unit, detail }: { label: ReactNode; value: number | string; unit?: string; detail?: ReactNode }) {
  return (
    <div className="max-w-48 space-y-1 rounded-control border border-border bg-surface-elevated px-3 py-2 wrap-anywhere">
      <p className="text-xs text-text-secondary">{label}</p>
      <p className="text-base font-bold text-primary">{value}{unit && <> {unit}</>}</p>
      {detail && <p className="text-xs text-text-secondary">{detail}</p>}
    </div>
  )
}
