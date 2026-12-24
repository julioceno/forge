import type { ActivityPeriod } from '../../../components/forge/analytics/activity-days'
import type { WorkoutExercise, WorkoutRecord } from '../../workouts/workout-model'

export const validHistory = (history: WorkoutRecord[]) => history
  .filter((record) => record.exercises.some((exercise) => exercise.sets.some((set) => set.done)))
  .toSorted((a, b) => a.performedAt - b.performedAt || a.id.localeCompare(b.id))

export const localDay = (time: number) => {
  const date = new Date(time)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function periodHistory(history: WorkoutRecord[], days: number, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1).getTime()
  return validHistory(history).filter((record) => record.performedAt >= start && record.performedAt <= now.getTime())
}

export function totals(history: WorkoutRecord[]) {
  const records = validHistory(history)
  const sets = records.flatMap((record) => record.exercises.flatMap((exercise) => exercise.sets.filter((set) => set.done)))
  return {
    workouts: records.length,
    duration: records.reduce((sum, record) => sum + (record.duration ?? 0), 0),
    sets: sets.length,
    volume: sets.reduce((sum, set) => sum + (set.weightKg === undefined ? 0 : set.weightKg * set.reps), 0),
  }
}

export function exerciseSessions(history: WorkoutRecord[], id: string) {
  return validHistory(history).flatMap((record) => record.exercises
    .filter((exercise) => exercise.exerciseId === id && exercise.sets.some((set) => set.done))
    .map((exercise) => ({ record, exercise })))
}

export function exerciseMetrics(exercise: WorkoutExercise) {
  const sets = exercise.sets.filter((set) => set.done)
  return {
    sets: sets.length,
    load: Math.max(0, ...sets.map((set) => set.weightKg ?? 0)),
    reps: sets.reduce((sum, set) => sum + set.reps, 0),
    volume: sets.reduce((sum, set) => sum + (set.weightKg ?? 0) * set.reps, 0),
  }
}

export type PersonalRecord = { exerciseId: string; name: string; muscle: string; at: number; recordId: string; kind: string; value: number; unit: string; improvement?: number }

export function personalRecords(history: WorkoutRecord[]) {
  const best = new Map<string, { load: number; volume: number; repsByLoad: Map<number, number> }>()
  const records: PersonalRecord[] = []
  for (const record of validHistory(history)) {
    for (const exercise of record.exercises) {
      const sets = exercise.sets.filter((set) => set.done)
      if (!sets.length) continue
      const hasPreviousSession = best.has(exercise.exerciseId)
      const previous = best.get(exercise.exerciseId) ?? { load: -1, volume: -1, repsByLoad: new Map<number, number>() }
      const metrics = exerciseMetrics(exercise)
      const add = (kind: string, value: number, prior: number, unit: string) => {
        if (!hasPreviousSession || prior < 0 || value <= prior || value <= 0) return
        records.push({ exerciseId: exercise.exerciseId, name: exercise.name, muscle: exercise.muscle,
          at: record.performedAt, recordId: record.id, kind, value, unit,
          improvement: prior >= 0 ? value - prior : undefined })
      }
      if (sets.some((set) => set.weightKg !== undefined)) {
        add('Maior carga', metrics.load, previous.load, 'kg')
        previous.load = Math.max(previous.load, metrics.load)
      }
      add('Maior volume', metrics.volume, previous.volume, 'kg')
      previous.volume = Math.max(previous.volume, metrics.volume)
      for (const set of sets) {
        const load = set.weightKg ?? 0
        const prior = previous.repsByLoad.get(load) ?? -1
        add(`Repetições com ${load} kg`, set.reps, prior, 'reps')
        previous.repsByLoad.set(load, Math.max(prior, set.reps))
      }
      best.set(exercise.exerciseId, previous)
    }
  }
  return records.toReversed()
}

export function muscleDistribution(history: WorkoutRecord[]) {
  const groups = new Map<string, number>()
  for (const record of validHistory(history)) {
    for (const exercise of record.exercises) {
      const count = exercise.sets.filter((set) => set.done).length
      groups.set(exercise.muscle, (groups.get(exercise.muscle) ?? 0) + count)
    }
  }
  return [...groups].map(([label, value]) => ({ label, value })).toSorted((a, b) => b.value - a.value)
}

export function volumeWeeks(history: WorkoutRecord[], now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weeks = Array.from({ length: 4 }, (_, index) => {
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (3 - index) * 7)
    const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6)
    return { label: `Sem ${index + 1}`, value: totals(history.filter((record) =>
      record.performedAt >= start.getTime() && record.performedAt < end.getTime() + 86400000)).volume }
  })
  return weeks
}

export function weeklyStats(history: WorkoutRecord[], now = new Date()) {
  const records = validHistory(history)
  const monday = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    day.setDate(day.getDate() - (day.getDay() + 6) % 7)
    return day.getTime()
  }
  const thisWeek = monday(now)
  const weeks = new Map<number, number>()
  for (const record of records) {
    const week = monday(new Date(record.performedAt))
    weeks.set(week, (weeks.get(week) ?? 0) + 1)
  }
  let cursor = weeks.has(thisWeek) ? thisWeek : monday(new Date(thisWeek - 1))
  let current = 0
  while (weeks.has(cursor)) { current++; cursor = monday(new Date(cursor - 1)) }
  let longest = 0
  let running = 0
  for (let week = Math.min(thisWeek, ...weeks.keys()); week <= thisWeek; week = monday(new Date(week + 7 * 86400000))) {
    running = weeks.has(week) ? running + 1 : 0
    longest = Math.max(longest, running)
  }
  const days = new Set(records.map((record) => localDay(record.performedAt)))
  return { current, longest, thisWeek: weeks.get(thisWeek) ?? 0, trainedDays: days.size,
    average: weeks.size ? records.length / weeks.size : 0, days }
}

export function activityPeriods(history: WorkoutRecord[], now = new Date()): ActivityPeriod[] {
  return [90, 183, 365].map((length, index) => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - length + 1)
    const subset = periodHistory(history, length, now)
    const dates = new Map<string, { workouts: number; sets: number; duration: number }>()
    for (const record of subset) {
      const key = localDay(record.performedAt)
      const entry = dates.get(key) ?? { workouts: 0, sets: 0, duration: 0 }
      entry.workouts++
      entry.sets += totals([record]).sets
      entry.duration += record.duration ?? 0
      dates.set(key, entry)
    }
    const stats = weeklyStats(subset, now)
    return {
      value: String(length), label: ['90 dias', '6 meses', '1 ano'][index],
      start: localDay(start.getTime()), end: localDay(now.getTime()),
      totalWorkouts: subset.length, trainedDays: dates.size, longestStreak: stats.longest,
      days: [...dates].map(([date, entry]) => ({ date, workouts: entry.workouts, sets: entry.sets,
        duration: `${Math.round(entry.duration / 60000)} min` })),
    }
  })
}
