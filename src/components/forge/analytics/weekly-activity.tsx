import { CalendarDays, Check } from 'lucide-react'
import { Card } from '../surfaces/card'

export function WeeklyActivity({ total, days, description = 'Nesta semana' }: {
  total: number; days: readonly { label: string; name: string; active: boolean }[]; description?: string
}) {
  return (
    <Card className="space-y-2 border-0 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xl font-bold">{total} {total === 1 ? 'treino' : 'treinos'}</p>
          <p className="mt-1 text-xs text-text-secondary">{description}</p>
        </div>
        <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
      </div>
      <ul className="grid grid-cols-7 gap-1">
        {days.map(({ label, name, active }) => (
          <li key={name} className="flex flex-col items-center gap-1 text-xs text-text-secondary">
            <span aria-hidden="true">{label}</span>
            <span className="sr-only">{name}: {active ? 'com treino' : 'sem treino'}</span>
            <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full ${active ? 'bg-primary-muted text-primary' : 'bg-border'}`}>
              {active ? <Check className="size-3" /> : '·'}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
