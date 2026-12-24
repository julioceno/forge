import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { periodHistory, personalRecords, totals, volumeWeeks, weeklyStats } from '../model/analytics'

export function useEvolutionHome() {
  const { history, ready } = useWorkout()
  const [params, setParams] = useSearchParams()
  const weeklyTarget = Number(localStorage.getItem('forge-weekly-goal')) || undefined
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('Todos')
  const tab = params.get('aba') ?? 'visao'
  const period = Number(params.get('periodo') ?? 30)
  const filtered = periodHistory(history, period)
  const stats = weeklyStats(history)
  const metrics = totals(filtered)
  const records = personalRecords(filtered)
  const weeks = volumeWeeks(filtered)
  function changeTab(next: string) { setParams((current) => { current.set('aba', next); return current }, { replace: true }) }
  function changePeriod(next: string) { setParams((current) => { current.set('periodo', next); return current }, { replace: true }) }
  return { history, ready, tab, period, stats, metrics, records, weeks, changeTab, changePeriod, query, setQuery, muscle, setMuscle, weeklyTarget }
}
