import { Line, useIsTooltipActive } from 'recharts'

function latestDot({ index, cx, cy }: { index?: number; cx?: number; cy?: number }, last: number) {
  return index === last ? <circle key={index} cx={cx} cy={cy} r={5} fill="var(--color-primary)" /> : null
}

export function ProgressLineSeries({ last }: { last: number }) {
  const active = useIsTooltipActive()
  return (
    <Line dataKey="value" type="linear" stroke="var(--color-primary)" strokeWidth={3}
      isAnimationActive={false} dot={active ? false : (props) => latestDot(props, last)}
      activeDot={{ r: 5, fill: 'var(--color-primary)', stroke: 'var(--color-surface)', strokeWidth: 2 }} />
  )
}
