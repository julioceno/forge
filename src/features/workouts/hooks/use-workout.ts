import { useContext } from 'react'
import { WorkoutContext } from './workout-context'

export function useWorkout() {
  const context = useContext(WorkoutContext)
  if (!context) throw new Error('WorkoutProvider ausente.')
  return context
}

