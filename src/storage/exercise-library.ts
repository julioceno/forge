import { exerciseSchema, normalizeExerciseName, type ExerciseInput, type RegisteredExercise } from '../features/exercises/exercise-schema'
import { ForgeDatabase } from './forge-database'

const storeName = 'exercises'

type StoredExercise = RegisteredExercise & { normalizedName: string }

export async function readExercises(): Promise<RegisteredExercise[]> {
  const db = await ForgeDatabase.open()
  try {
    const exercises = await new Promise<StoredExercise[]>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly')
      const request = transaction.objectStore(storeName).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return exercises.sort((a, b) => b.createdAt - a.createdAt)
  } finally {
    db.close()
  }
}

export class DuplicateExerciseError extends Error {}

export async function saveExercise(input: ExerciseInput, existingId?: string): Promise<RegisteredExercise> {
  const exercise = exerciseSchema.parse(input)
  const normalizedName = normalizeExerciseName(exercise.name)
  const db = await ForgeDatabase.open()
  try {
    return await new Promise<RegisteredExercise>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      let saved: StoredExercise
      let reason: Error | undefined

      if (existingId !== undefined) {
        const request = store.get(existingId)
        request.onsuccess = () => {
          const existing = request.result as StoredExercise | undefined
          if (!existing) {
            reason = new Error('Exercício indisponível.')
            transaction.abort()
            return
          }
          saved = { ...existing, ...exercise, normalizedName }
          store.put(saved)
        }
      } else {
        saved = { ...exercise, normalizedName, id: crypto.randomUUID(), createdAt: Date.now() }
        store.add(saved)
      }

      transaction.oncomplete = () => resolve(saved)
      transaction.onabort = () => {
        const error = reason ?? transaction.error
        reject(error?.name === 'ConstraintError' ? new DuplicateExerciseError() : error)
      }
    })
  } finally {
    db.close()
  }
}

export class ExerciseInRoutineError extends Error {}

export async function deleteExercise(id: string): Promise<void> {
  const db = await ForgeDatabase.open()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(['exercises', 'routines'], 'readwrite')
      let error: Error | undefined
      const request = transaction.objectStore('routines').getAll()
      request.onsuccess = () => {
        if (request.result.some((routine) => routine.exercises.some((item: { exerciseId: string }) => item.exerciseId === id))) {
          error = new ExerciseInRoutineError()
          transaction.abort()
          return
        }
        transaction.objectStore('exercises').delete(id)
      }
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(error ?? transaction.error)
    })
  } finally {
    db.close()
  }
}
