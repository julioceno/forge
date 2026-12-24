import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { ChartDatum } from '../chart-data'
import { ChartTooltip } from '../chart-tooltip'
import { useChartSelection } from './use-chart-selection'

const formatValue = new Intl.NumberFormat('pt-BR').format

export function HorizontalBarChart({ data, label, unit }: {
  data: readonly ChartDatum[]; label: string; unit?: string
}) {
  const { selected, select } = useChartSelection()
  const max = Math.max(1, ...data.map(({ value }) => value))
  if (data.length === 0) return null
  return (
    <ul aria-label={label}>
      {data.map((point, index) => {
        const value = formatValue(point.value)
        return (
          <li key={`${point.label}-${index}`}>
            <button type="button" aria-expanded={selected === index} onClick={() => select(index)}
              className="tap-control flex min-h-11 w-full flex-col justify-center gap-1 rounded-md text-left text-xs">
              <span className="flex w-full items-baseline justify-between gap-2 wrap-anywhere">
                <span className="min-w-0">{point.label}</span>
                <span className="min-w-0 max-w-[50%] text-right text-text-secondary">{value}{unit && <> {unit}</>}</span>
              </span>
              <span aria-hidden="true" className="block w-full">
                <ResponsiveContainer width="100%" height={5} minWidth={0}>
                  <BarChart layout="vertical" data={[point]} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                    accessibilityLayer={false}>
                    <XAxis type="number" hide domain={[0, max]} />
                    <YAxis type="category" hide dataKey="label" />
                    <Bar dataKey="value" barSize={5} radius={3} isAnimationActive={false} fill="var(--color-primary)"
                      background={{ fill: 'var(--color-border)', radius: 3 }} />
                  </BarChart>
                </ResponsiveContainer>
              </span>
            </button>
            {selected === index && <ChartTooltip {...point} value={value} unit={unit} />}
          </li>
        )
      })}
    </ul>
  )
}
