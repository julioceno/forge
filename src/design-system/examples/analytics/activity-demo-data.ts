import type { ActivityDay, ActivityPeriod } from '../../../components/forge/analytics/activity-days'

const end = '2026-12-24'
const dates = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(end)
  date.setUTCDate(date.getUTCDate() - 364 + index)
  return date
})
const days: ActivityDay[] = dates.flatMap((date, index) => {
  if (date.getUTCDay() === 0 || (index * 11) % 17 > 10) return []
  const sets = 2 + (index * 13) % 24
  return [{
    date: date.toISOString().slice(0, 10),
    workouts: sets >= 24 ? 2 : 1,
    sets,
    duration: `${15 + sets * 3} min`,
  }]
})

export const activityPeriods = [
  { value: '90', label: '90 dias', start: '2026-09-26', longestStreak: 8 },
  { value: '6m', label: '6 meses', start: '2026-06-25', longestStreak: 12 },
  { value: '1y', label: '1 ano', start: '2025-12-25', longestStreak: 16 },
].map((period): ActivityPeriod => {
  const entries = days.filter((day) => day.date >= period.start)
  return {
    ...period,
    end,
    days: entries,
    trainedDays: entries.length,
    totalWorkouts: entries.reduce((total, day) => total + day.workouts, 0),
  }
})

export const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
