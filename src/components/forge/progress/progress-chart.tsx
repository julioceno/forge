import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { Card } from '../surfaces/card'

type Datum = { label: string; value: number }

type ProgressChartProps = {
  title: string
  description: string
  data: readonly Datum[]
  ticks: readonly number[]
  variant?: 'line' | 'bar'
  unit?: string
  control?: ReactNode
  animateBars?: boolean
}

const number = new Intl.NumberFormat('pt-BR')

export function ProgressChart({ title, description, data, ticks, variant = 'line', unit, control, animateBars = false }: ProgressChartProps) {
  const reducedMotion = useReducedMotion()
  const animate = animateBars && !reducedMotion
  const min = ticks[0] ?? 0
  const max = ticks.at(-1) ?? 1
  const height = (value: number) => Math.min(100, Math.max(0, (value - min) / (max - min || 1) * 100))
  const x = (index: number) => (index + 0.5) / data.length * 100

  return (
    <Card className="min-w-0 space-y-4 border-control-border">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-xl leading-tight font-bold">{title}</h4>
          <p className="mt-1 text-sm text-text-secondary">{description}</p>
        </div>
        {control}
      </div>
      {data.length > 0 ? <>
        <div aria-hidden="true" className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-2">
          <div className="relative h-40 min-w-8 sm:h-48">
            {ticks.map((tick) => <span key={tick} className="absolute right-0 translate-y-1/2 text-xs text-text-secondary tabular-nums"
              style={{ bottom: `${height(tick)}%` }}>{number.format(tick)}</span>)}
          </div>
          <div className="relative h-40 border-b border-l border-control-border sm:h-48">
            {ticks.filter((tick) => tick !== min).map((tick) => <div key={tick} className="absolute inset-x-0 border-t border-dashed border-control-border"
              style={{ bottom: `${height(tick)}%` }} />)}
            {variant === 'line' ? <>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                <polyline points={data.map((point, index) => `${x(index)},${100 - height(point.value)}`).join(' ')}
                  fill="none" stroke="var(--color-primary)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              </svg>
              {data.map((point, index) => <span key={point.label} title={`${point.label}: ${number.format(point.value)}`}
                className="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full border border-text-primary bg-primary"
                style={{ left: `${x(index)}%`, bottom: `${height(point.value)}%` }} />)}
            </> : data.map((point, index) => <motion.span key={point.label} title={`${point.label}: ${number.format(point.value)}`}
              className="absolute bottom-0 origin-bottom -translate-x-1/2 rounded-t-lg bg-primary"
              initial={animate ? { scaleY: 0 } : false}
              whileInView={animate ? { scaleY: 1 } : undefined}
              viewport={{ once: true }}
              transition={{ duration: animate ? 0.55 : 0, delay: animate ? index * 0.07 : 0, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: `${x(index)}%`, width: `${70 / data.length}%`, height: `${height(point.value)}%`, opacity: 0.42 + (index + 1) / data.length * 0.58 }} />)}
          </div>
          <div />
          <div className="mt-2 grid text-center text-xs text-text-secondary" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0,1fr))` }}>
            {data.map((point) => <span key={point.label}>{point.label}</span>)}
          </div>
        </div>
        <details className="text-xs text-text-secondary">
          <summary className="tap-control flex min-h-11 cursor-pointer items-center gap-1 before:content-['▸'] open:before:content-['▾']">Ver dados de {title.toLocaleLowerCase('pt-BR')}</summary>
          <dl className="grid grid-cols-[1fr_auto] gap-1">
            {data.map((point) => <div key={point.label} className="contents"><dt>{point.label}</dt><dd>{number.format(point.value)}{unit && ` ${unit}`}</dd></div>)}
          </dl>
        </details>
      </> : <p className="text-sm text-text-secondary">Nenhum dado disponível para o período.</p>}
    </Card>
  )
}
