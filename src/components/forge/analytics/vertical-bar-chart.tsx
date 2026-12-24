import { BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChartDatum } from './chart-data'
import { VerticalBarSeries } from './vertical-bar-series'
import { ChartTooltip } from './chart-tooltip'

export function VerticalBarChart({ data, label, unit, selectedIndex = data.length - 1 }: {
  data: readonly ChartDatum[]; label: string; unit?: string; selectedIndex?: number
}) {
  if (data.length === 0) return null
  return (
    <ResponsiveContainer width="100%" height={220} minWidth={0}>
      <BarChart data={data} title={label} margin={{ top: 12, right: 4, left: 4, bottom: 4 }} className="touch-pan-y">
        <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={12} tickMargin={8}
          tick={{ fill: 'var(--color-text-secondary)', fontSize: 13 }} />
        <YAxis hide />
        <Tooltip trigger="click" cursor={false} isAnimationActive={false} content={({ active, payload }) => {
          const point: ChartDatum | undefined = payload[0]?.payload
          return active && point ? <ChartTooltip {...point} unit={unit} /> : null
        }} />
        <VerticalBarSeries selectedIndex={selectedIndex} />
      </BarChart>
    </ResponsiveContainer>
  )
}
