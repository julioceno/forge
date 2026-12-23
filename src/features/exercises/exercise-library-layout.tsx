import { useEffect, useState } from 'react'
import { Outlet, useOutletContext } from 'react-router'
import { readExercises, saveExercise } from '../../storage/exercise-library'
import type { ExerciseInput, RegisteredExercise } from './exercise-schema'

type ExerciseLibrary = {
  exercises: RegisteredExercise[]
  status: 'loading' | 'ready' | 'error'
  retry: () => void
  create: (input: ExerciseInput) => Promise<RegisteredExercise>
  savedId?: string
  dismissSaved: () => void
}

export function useExerciseLibrary() {
  return useOutletContext<ExerciseLibrary>()
}

export function ExerciseLibraryLayout() {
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

  const value: ExerciseLibrary = {
    exercises, status, create, savedId,
    retry: () => { setStatus('loading'); setRevision((current) => current + 1) },
    dismissSaved: () => setSavedId(undefined),
  }
  return <Outlet context={value} />
}
