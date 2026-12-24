import { useState } from 'react'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { activityPeriods, localDay, weeklyStats } from '../model/analytics'

const key = 'forge-weekly-goal'
export function useConsistency() {
  const { history } = useWorkout()
  const [period, setPeriod] = useState('90')
  const [target, setTarget] = useState<number | undefined>(() => {
    const stored = localStorage.getItem(key)
    return stored ? Number(stored) : undefined
  })
  function saveTarget(next?: number) {
    if (next && next > 0) localStorage.setItem(key, String(next))
    else localStorage.removeItem(key)
    setTarget(next)
  }
  const periods = activityPeriods(history)
  const stats = weeklyStats(history)
  const selected = periods.find((item) => item.value === period) ?? periods[0]
  const workoutsForDay = (day: string) => history.filter((record) => localDay(record.performedAt) === day)
  return { period, setPeriod, target, saveTarget, periods, stats, selected, workoutsForDay }
}
