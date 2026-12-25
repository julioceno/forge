import { useCallback, useRef, useState } from 'react'
import { deleteExercise, readExercises, saveExercise } from '../../../storage/exercise-library'
import { deleteRoutine, readRoutines, saveRoutine } from '../../../storage/routine-library'
import type { ExerciseInput, RegisteredExercise } from '../../exercises/exercise-schema'
import type { Routine, RoutineInput } from '../../routines/routine-schema'

type Status = 'loading' | 'ready' | 'error'

/** One live library for the lifetime of the app shell, not one per route.
 * Reads and durable writes share a queue so an older read cannot overwrite a
 * just-saved exercise or plan. IndexedDB remains the persistent source.
 */
export function useWorkoutLibrary() {
  const [exercises, setExercises] = useState<RegisteredExercise[]>([])
  const [routines, setRoutines] = useState<Routine[]>([])
  const [libraryStatus, setLibraryStatus] = useState<Status>('loading')
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const enqueue = useCallback(<T,>(action: () => Promise<T>) => {
    const next = queue.current.then(action)
    queue.current = next.catch(() => {})
    return next
  }, [])

  const refreshLibrary = useCallback(() => enqueue(async () => {
    try {
      const [library, plans] = await Promise.all([readExercises(), readRoutines()])
      setExercises(library)
      setRoutines(plans)
      setLibraryStatus('ready')
      return library
    } catch (error) {
      setLibraryStatus((current) => current === 'ready' ? current : 'error')
      throw error
    }
  }), [enqueue])

  function registerExercise(input: ExerciseInput) {
    return enqueue(async () => {
      const exercise = await saveExercise(input)
      setExercises((current) => [exercise, ...current.filter(({ id }) => id !== exercise.id)])
      return exercise
    })
  }

  function editExercise(id: string, input: ExerciseInput) {
    return enqueue(async () => {
      const exercise = await saveExercise(input, id)
      setExercises((current) => current.map((item) => item.id === id ? exercise : item))
      return exercise
    })
  }

  function removeExercise(id: string) {
    return enqueue(async () => {
      await deleteExercise(id)
      setExercises((current) => current.filter((item) => item.id !== id))
    })
  }

  function persistRoutine(input: RoutineInput, id?: string) {
    return enqueue(async () => {
      const routine = await saveRoutine(input, id)
      setRoutines((current) => [routine, ...current.filter((item) => item.id !== routine.id)])
      return routine
    })
  }

  function removeRoutine(id: string) {
    return enqueue(async () => {
      await deleteRoutine(id)
      setRoutines((current) => current.filter((item) => item.id !== id))
    })
  }

  function retryLibrary() {
    setLibraryStatus((current) => current === 'ready' ? current : 'loading')
    void refreshLibrary().catch(() => {})
  }

  return { exercises, routines, libraryStatus, refreshLibrary, registerExercise, editExercise, removeExercise, persistRoutine, removeRoutine, retryLibrary }
}
