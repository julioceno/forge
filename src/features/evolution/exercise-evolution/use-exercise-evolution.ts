import { useState } from 'react'
import { useParams } from 'react-router'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { exerciseMetrics, exerciseSessions, personalRecords } from '../model/analytics'

export function useExerciseEvolution() {
  const { exerciseId = '' } = useParams()
  const { history, ready } = useWorkout()
  const [indicator, setIndicator] = useState('load')
  const sessions = exerciseSessions(history, exerciseId)
  const exercise = sessions.at(-1)?.exercise
  const metrics = sessions.map(({ record, exercise: entry }) => ({
    record, ...exerciseMetrics(entry), exercise: entry,
  }))
  const records = personalRecords(history).filter((item) => item.exerciseId === exerciseId)
  return { ready, exercise, metrics, records, indicator, setIndicator }
}
