import { useEffect, useState } from 'react'
import { useWorkout } from '../../workouts/hooks/use-workout'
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

export function useExerciseLibraryState() {
  const { exercises, libraryStatus, refreshLibrary, registerExercise, removeExercise, retryLibrary } = useWorkout()
  const [savedId, setSavedId] = useState<string>()

  // Revalidate in the background; already-loaded rows stay on screen.
  useEffect(() => { void refreshLibrary().catch(() => {}) }, [refreshLibrary])

  async function create(input: ExerciseInput) {
    const exercise = await registerExercise(input)
    setSavedId(exercise.id)
    return exercise
  }

  const value: ExerciseLibrary = {
    exercises, status: libraryStatus, create, remove: removeExercise, savedId,
    retry: retryLibrary, dismissSaved: () => setSavedId(undefined),
  }
  return value
}
