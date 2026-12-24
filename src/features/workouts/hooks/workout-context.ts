import { createContext } from 'react'
import type { useWorkoutState } from '../workout-provider/use-workout-state'

export const WorkoutContext = createContext<ReturnType<typeof useWorkoutState> | null>(null)
