import { useEffect, useState } from 'react'
import { useWorkout } from '../../workouts/hooks/use-workout'
import type { ExerciseInput } from '../exercise-schema'
import type { ExerciseLibrary } from '../hooks/use-exercise-library'

export function useExerciseLibraryState() {
  const { exercises, libraryStatus, refreshLibrary, registerExercise, editExercise, removeExercise, retryLibrary } = useWorkout()
  const [savedId, setSavedId] = useState<string>()
  const [editedId, setEditedId] = useState<string>()

  // Revalidate in the background; already-loaded rows stay on screen.
  useEffect(() => { void refreshLibrary().catch(() => {}) }, [refreshLibrary])

  async function create(input: ExerciseInput) {
    const exercise = await registerExercise(input)
    setSavedId(exercise.id)
    return exercise
  }

  async function edit(id: string, input: ExerciseInput) {
    const exercise = await editExercise(id, input)
    setEditedId(exercise.id)
    return exercise
  }

  const value: ExerciseLibrary = {
    exercises, status: libraryStatus, create, edit, remove: removeExercise, savedId, editedId,
    dismissEdited: () => setEditedId(undefined),
    retry: retryLibrary, dismissSaved: () => setSavedId(undefined),
  }
  return value
}
