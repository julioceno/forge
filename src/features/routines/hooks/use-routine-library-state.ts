import { useEffect, useState } from 'react'
import { readExercises } from '../../../storage/exercise-library'
import { deleteRoutine, readRoutines, saveRoutine } from '../../../storage/routine-library'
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
  const [routines, setRoutines] = useState<Routine[]>([])
  const [exercises, setExercises] = useState<RegisteredExercise[]>([])
  const [status, setStatus] = useState<RoutineLibrary['status']>('loading')
  const [revision, setRevision] = useState(0)
  const [notice, setNotice] = useState<RoutineNotice>()

  useEffect(() => {
    let active = true
    Promise.all([readRoutines(), readExercises()]).then(([records, library]) => {
      if (!active) return
      setRoutines(records)
      setExercises(library)
      setStatus('ready')
    }, () => {
      if (active) setStatus('error')
    })
    return () => {
      active = false
    }
  }, [revision])

  useEffect(() => {
    if (notice?.kind !== 'created') return
    const timer = window.setTimeout(() => setNotice(undefined), 6500)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function save(input: RoutineInput, id?: string) {
    const routine = await saveRoutine(input, id)
    setRoutines((current) => [routine, ...current.filter((item) => item.id !== routine.id)])
    setNotice({ kind: id ? 'updated' : 'created', id: routine.id })
  }

  async function remove(id: string) {
    await deleteRoutine(id)
    setRoutines((current) => current.filter((routine) => routine.id !== id))
    setNotice({ kind: 'deleted' })
  }

  const context: RoutineLibrary = {
    routines, exercises, status, save, remove, notice,
    retry: () => {
      setStatus('loading')
      setRevision((current) => current + 1)
    },
    dismissNotice: () => setNotice(undefined),
  }

  return context
}
