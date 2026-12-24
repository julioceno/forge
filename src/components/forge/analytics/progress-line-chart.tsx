import { CartesianGrid, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChartDatum } from './chart-data'
import { ProgressLineSeries } from './progress-line-series'
import { ChartTooltip } from './chart-tooltip'

export function ProgressLineChart({ data, unit, label, initialIndex }: {
  data: readonly ChartDatum[]; unit?: string; label: string; initialIndex?: number
}) {
  if (data.length === 0) return null
  const formatTick = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format
  return (
    <div className="min-w-0">
      <ResponsiveContainer width="100%" height={240} minWidth={0}>
        <LineChart title={label} data={data} margin={{ top: 16, right: 15, bottom: 10, left: 0 }}
          className="touch-pan-y">
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="5 5" />
          <XAxis dataKey="label" hide padding={{ left: 7, right: 7 }} />
          <YAxis axisLine={false} tickLine={false} tickCount={3} width={46} tickFormatter={formatTick}
            domain={['auto', 'auto']} tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }} />
          <Tooltip trigger="click" defaultIndex={initialIndex} isAnimationActive={false}
            cursor={{ stroke: 'var(--color-text-muted)', strokeDasharray: '5 5' }}
            content={({ active, payload }) => {
              const point: ChartDatum | undefined = payload[0]?.payload
              return active && point ? <ChartTooltip {...point} unit={unit} /> : null
            }} />
          <ProgressLineSeries last={data.length - 1} />
        </LineChart>
      </ResponsiveContainer>
      <div aria-hidden="true" className="flex justify-between gap-4 text-xs wrap-anywhere text-text-secondary">
        <span>{data[0].label}</span>{data.length > 1 && <span className="text-right">{data.at(-1)?.label}</span>}
      </div>
    </div>
  )
}
