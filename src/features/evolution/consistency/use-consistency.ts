import { useEffect, useState } from 'react'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { activityPeriods, localDay, weeklyStats } from '../model/analytics'

export function useConsistency() {
  const { history, weeklyTarget: target, saveWeeklyTarget } = useWorkout()
  const [period, setPeriod] = useState('90')
  const [draftGoal, setDraftGoal] = useState(String(target ?? 3))
  useEffect(() => setDraftGoal(String(target ?? 3)), [target])
  const [savingGoal, setSavingGoal] = useState(false)
  const [goalError, setGoalError] = useState('')
  async function saveTarget(next?: number) {
    if (savingGoal) return false
    setSavingGoal(true)
    setGoalError('')
    try {
      await saveWeeklyTarget(next)
      return true
    } catch {
      setGoalError('Não foi possível salvar a meta.')
      return false
    } finally { setSavingGoal(false) }
  }
  const periods = activityPeriods(history)
  const stats = weeklyStats(history)
  const selected = periods.find((item) => item.value === period) ?? periods[0]
  const workoutsForDay = (day: string) => history.filter((record) => localDay(record.performedAt) === day)
  return { period, setPeriod, target, draftGoal, setDraftGoal, saveTarget, savingGoal, goalError, periods, stats, selected, workoutsForDay }
}
