import { CalendarDays } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import { Button } from '../../actions/button'
import { Card } from '../../surfaces/card'
import { activityWeeks, trainingIntensity, type ActivityDay, type ActivityPeriod } from '../activity-days'
import { PeriodSelector } from '../period-selector'
import { useActivityDay } from './use-activity-day'

const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })
const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'UTC' })
const colors = ['bg-border', 'bg-primary-muted', 'bg-primary/35', 'bg-primary/65', 'bg-primary']
const weekdays = ['S', '', 'Q', '', 'S', '', '']

export function ActivityHeatmap({ periods, value, onChange, onOpenWorkouts, thresholds = [5, 12, 20] }: {
  periods: readonly ActivityPeriod[]; value: string; onChange: (value: string) => void
  onOpenWorkouts?: (day: ActivityDay) => void; thresholds?: readonly [number, number, number]
}) {
  const period = periods.find((option) => option.value === value)
  const { date, select } = useActivityDay(value)
  if (!period) return null

  const byDate = new Map(period.days.map((day) => [day.date, day]))
  const weeks = activityWeeks(period)
  const selectedDate = date && date >= period.start && date <= period.end ? date : null
  const selected = selectedDate ? byDate.get(selectedDate) : undefined

  return (
    <Card className="min-w-0 space-y-3 border-0 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <h5 className="text-sm font-semibold">Frequência de treino</h5>
        <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
      </div>
      <p><strong className="text-xl">{period.totalWorkouts}</strong>{' '}
        <span className="text-xs font-semibold text-text-secondary">{period.totalWorkouts === 1 ? 'treino realizado' : 'treinos realizados'}</span>
      </p>
      <PeriodSelector label="Período da frequência de treino" options={periods} value={value} onChange={(next) => {
        if (date) select(date)
        onChange(next)
      }} />
      <div className="flex min-w-0 gap-1.5">
        <div aria-hidden="true" className="grid shrink-0 auto-rows-[1.5rem] gap-0.5 pt-6 text-center text-xs text-text-secondary">
          {weekdays.map((label, index) => <span key={index} className="grid place-items-center">{label}</span>)}
        </div>
        <div role="region" aria-label="Calendário de treinos" tabIndex={0} className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain px-0.5 pb-2 [scrollbar-width:thin]">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(1.5rem, 1fr))` }}>
            {weeks.map((week, index) => {
              const first = week.find((day) => day !== null)
              const previous = weeks[index - 1]?.find((day) => day !== null)
              const marker = first && first.slice(0, 7) !== previous?.slice(0, 7) ? first : null
              return (
                <div key={first} className="grid grid-rows-[1.375rem_repeat(7,1.5rem)] gap-0.5">
                  <span aria-hidden="true" className="pointer-events-none w-max whitespace-nowrap text-xs capitalize text-text-secondary">
                    {marker && monthFormat.format(new Date(marker)).replace('.', '')}
                  </span>
                  {week.map((day, weekday) => {
                    if (!day) return <span aria-hidden="true" key={weekday} />
                    const entry = byDate.get(day)
                    const workouts = entry?.workouts ?? 0
                    return (
                      <button type="button" key={day} onClick={() => select(day)}
                        aria-label={`${dateFormat.format(new Date(day))}, ${workouts} ${workouts === 1 ? 'treino' : 'treinos'}`}
                        aria-pressed={day === selectedDate}
                        className="tap-control grid min-h-6 place-items-stretch rounded-sm p-px aria-pressed:ring-1 aria-pressed:ring-primary focus-visible:-outline-offset-2">
                        <span aria-hidden="true" className={twMerge('rounded-sm', colors[trainingIntensity(workouts > 0 ? entry?.sets ?? 0 : 0, thresholds)])} />
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-1 text-xs text-text-secondary" aria-label="Intensidade de séries, de menos a mais">
        Menos{colors.map((color) => <span key={color} aria-hidden="true" className={twMerge('size-2.5 rounded-xs', color)} />)}Mais
      </div>
      {selectedDate && (
        <div className="space-y-2 rounded-control bg-surface-elevated p-3">
          <div aria-live="polite" className="space-y-1">
            <p className="text-sm font-semibold capitalize">{dateFormat.format(new Date(selectedDate))}</p>
            <p className="text-xs text-text-secondary">{selected?.workouts ?? 0} {selected?.workouts === 1 ? 'treino' : 'treinos'} · {selected?.sets ?? 0} {selected?.sets === 1 ? 'série' : 'séries'} · {selected?.duration ?? '0 min'}</p>
          </div>
          {selected && selected.workouts > 0 && onOpenWorkouts && (
            <Button variant="secondary" onClick={() => onOpenWorkouts(selected)}>Consultar treinos</Button>
          )}
        </div>
      )}
      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3">
        <div><dt className="text-xs text-text-secondary">Dias treinados</dt><dd className="mt-1 text-sm font-bold">{period.trainedDays}</dd></div>
        <div><dt className="text-xs text-text-secondary">Maior sequência semanal</dt><dd className="mt-1 text-sm font-bold">{period.longestStreak} {period.longestStreak === 1 ? 'semana' : 'semanas'}</dd></div>
      </dl>
    </Card>
  )
}
