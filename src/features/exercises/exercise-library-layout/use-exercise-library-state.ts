import { useEffect, useState } from 'react'
import { deleteExercise, readExercises, saveExercise } from '../../../storage/exercise-library'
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
  const [exercises, setExercises] = useState<RegisteredExercise[]>([])
  const [status, setStatus] = useState<ExerciseLibrary['status']>('loading')
  const [revision, setRevision] = useState(0)
  const [savedId, setSavedId] = useState<string>()

  useEffect(() => {
    let active = true
    readExercises().then((records) => {
      if (!active) return
      setExercises((current) => {
        const merged = new Map([...records, ...current].map((exercise) => [exercise.id, exercise]))
        return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt)
      })
      setStatus('ready')
    }, () => {
      if (active) setStatus('error')
    })
    return () => { active = false }
  }, [revision])

  async function create(input: ExerciseInput) {
    const exercise = await saveExercise(input)
    setExercises((current) => [exercise, ...current])
    setSavedId(exercise.id)
    return exercise
  }

  async function remove(id: string) {
    await deleteExercise(id)
    setExercises((items) => items.filter((item) => item.id !== id))
  }

  const value: ExerciseLibrary = {
    exercises, status, create, remove, savedId,
    retry: () => { setStatus('loading'); setRevision((current) => current + 1) },
    dismissSaved: () => setSavedId(undefined),
  }
  return value
}
