import { Card } from '../surfaces/card'

const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const dateLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function ConsistencyCalendar({ year, month, days }: { year: number; month: number; days: readonly number[] }) {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const offset = (first.getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const date = dateLabel.format(first)
  const active = new Set(days)

  return (
    <Card className="min-w-0 space-y-3 border-control-border">
      <div>
        <h4 className="text-xl font-bold">Constância</h4>
        <p className="text-sm text-text-secondary">Dias de treino no mês · {date}</p>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-xs text-text-secondary">
        {weekdays.map((day) => <span key={day}>{day}</span>)}
      </div>
      <ol aria-label={`Dias de treino de ${date}`} className="grid grid-cols-7 gap-1">
        {Array.from({ length: count }, (_, i) => {
          const day = i + 1
          const trained = active.has(day)
          return <li key={day} style={day === 1 ? { gridColumnStart: offset + 1 } : undefined}
            className={`grid min-h-8 place-items-center rounded-xl border text-xs tabular-nums sm:min-h-9 sm:text-sm ${trained ? 'border-primary/40 bg-primary-muted font-bold text-text-primary' : 'border-border text-text-secondary'}`}>
            {day}<span className="sr-only">{trained ? ' — treino registrado' : ' — sem treino'}</span>
          </li>
        })}
      </ol>
    </Card>
  )
}
