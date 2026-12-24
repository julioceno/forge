import { Bar, Rectangle, useIsTooltipActive, type BarShapeProps } from 'recharts'

export function VerticalBarSeries({ selectedIndex }: { selectedIndex: number }) {
  const active = useIsTooltipActive()
  return (
    <Bar dataKey="value" maxBarSize={78} radius={8} isAnimationActive={false}
      shape={(props: BarShapeProps) => (
        <Rectangle {...props} fill={!active && props.index === selectedIndex
          ? 'var(--color-primary)' : 'color-mix(in srgb, var(--color-primary) 24%, var(--color-primary-muted))'} />
      )}
      activeBar={(props: BarShapeProps) => <Rectangle {...props} fill="var(--color-primary)" />} />
  )
}
