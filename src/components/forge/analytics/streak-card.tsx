import { Flame } from 'lucide-react'
import { Card } from '../surfaces/card'

function weeks(value: number) {
  return `${value} ${value === 1 ? 'semana' : 'semanas'}`
}

export function StreakCard({ current, longest }: { current: number; longest: number }) {
  return (
    <Card className="space-y-3 border-0 p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <Flame aria-hidden="true" className="size-5 shrink-0 text-primary" />
        <div>
          <p className="text-xl font-bold">{weeks(current)}</p>
          <p className="mt-1 text-xs text-text-secondary">Treinando consecutivamente</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
        <span className="text-text-secondary">Maior sequência</span><strong>{weeks(longest)}</strong>
      </div>
    </Card>
  )
}
