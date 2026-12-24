import { useOutletContext } from 'react-router'
import type { ExerciseInput, RegisteredExercise } from '../exercise-schema'

type ExerciseLibrary = {
  exercises: RegisteredExercise[]
  status: 'loading' | 'ready' | 'error'
  retry: () => void
  create: (input: ExerciseInput) => Promise<RegisteredExercise>
  remove: (id: string) => Promise<void>
  savedId?: string
  dismissSaved: () => void
}

export function useExerciseLibrary() {
  return useOutletContext<ExerciseLibrary>()
}

