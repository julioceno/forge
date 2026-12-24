import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import { Card } from '../surfaces/card'

const icons = { up: TrendingUp, down: TrendingDown, unchanged: Minus }
const tones = { positive: 'text-primary', negative: 'text-error', neutral: 'text-text-secondary' }

export function MetricComparison({
  value, description, direction, tone = 'neutral', inline,
}: {
  value: string; description?: string; direction: keyof typeof icons; tone?: keyof typeof tones; inline?: boolean
}) {
  const Icon = icons[direction]
  const Container = inline ? 'span' : Card
  return (
    <Container className={twMerge(
      'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs',
      !inline && 'rounded-control border-0 px-3 py-2.5',
      inline && 'justify-start',
    )}>
      <span className={twMerge('inline-flex min-w-0 items-center gap-1.5 font-semibold wrap-anywhere', tones[tone])}>
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />{value}
      </span>
      {description && <span className="min-w-0 wrap-anywhere text-text-secondary">{description}</span>}
    </Container>
  )
}
