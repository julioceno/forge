import type { HomeProgressData } from '../home/home-progress/home-progress'
import type { WorkoutRecord } from './workout-model'

export function workoutProgress(history: WorkoutRecord[], now = new Date()): HomeProgressData {
  const dates = history.map(({ performedAt }) => new Date(performedAt))
  const days = new Set(dates.map((date) => date.toDateString()))
  const day = new Date(now)
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1)
  let streakDays = 0
  while (days.has(day.toDateString())) {
    streakDays++
    day.setDate(day.getDate() - 1)
  }

  return {
    streakDays,
    monthlyWorkouts: dates.filter((date) =>
      date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth(),
    ).length,
  }
}
