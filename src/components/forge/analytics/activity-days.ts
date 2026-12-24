export type ActivityDay = {
  date: string
  workouts: number
  sets: number
  duration: string
}

export type ActivityPeriod = {
  value: string
  label: string
  start: string
  end: string
  days: readonly ActivityDay[]
  totalWorkouts: number
  trainedDays: number
  longestStreak: number
}

const dayInMs = 86_400_000

export function activityWeeks({ start, end }: ActivityPeriod) {
  const first = Date.parse(start)
  const last = Date.parse(end)
  const monday = (new Date(first).getUTCDay() + 6) % 7
  const weeks: (string | null)[][] = []
  for (let weekStart = first - monday * dayInMs; weekStart <= last; weekStart += 7 * dayInMs) {
    weeks.push(Array.from({ length: 7 }, (_, weekday) => {
      const time = weekStart + weekday * dayInMs
      return time >= first && time <= last ? new Date(time).toISOString().slice(0, 10) : null
    }))
  }
  return weeks
}

export function trainingIntensity(sets: number, thresholds: readonly [number, number, number]) {
  return sets > 0 ? 1 + thresholds.filter((minimum) => sets >= minimum).length : 0
}
