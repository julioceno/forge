import { useEffect, useState } from 'react'
import { useWorkout } from '../../workouts/hooks/use-workout'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import type { Routine, RoutineInput } from '../routine-schema'

type RoutineNotice = { kind: 'created' | 'updated'; id: string } | { kind: 'deleted' }
export type RoutineLibrary = {
  routines: Routine[]
  exercises: RegisteredExercise[]
  status: 'loading' | 'ready' | 'error'
  retry: () => void
  save: (input: RoutineInput, id?: string) => Promise<void>
  remove: (id: string) => Promise<void>
  notice?: RoutineNotice
  dismissNotice: () => void
}

export function useRoutineLibraryState() {
  const { routines, exercises, libraryStatus, refreshLibrary, persistRoutine, removeRoutine, retryLibrary } = useWorkout()
  const [notice, setNotice] = useState<RoutineNotice>()

  useEffect(() => { void refreshLibrary().catch(() => {}) }, [refreshLibrary])

  useEffect(() => {
    if (notice?.kind !== 'created') return
    const timer = window.setTimeout(() => setNotice(undefined), 6500)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function save(input: RoutineInput, id?: string) {
    const routine = await persistRoutine(input, id)
    setNotice({ kind: id ? 'updated' : 'created', id: routine.id })
  }

  async function remove(id: string) {
    await removeRoutine(id)
    setNotice({ kind: 'deleted' })
  }

  const context: RoutineLibrary = {
    routines, exercises, status: libraryStatus, save, remove, notice,
    retry: retryLibrary, dismissNotice: () => setNotice(undefined),
  }
  return context
}
