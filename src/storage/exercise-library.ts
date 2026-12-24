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

export async function saveExercise(input: ExerciseInput): Promise<RegisteredExercise> {
  const exercise = exerciseSchema.parse(input)
  const record: StoredExercise = {
    ...exercise,
    id: crypto.randomUUID(),
    normalizedName: normalizeExerciseName(exercise.name),
    createdAt: Date.now(),
  }
  const db = await ForgeDatabase.open()

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite')
      const request = transaction.objectStore(storeName).add(record)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => {
        const error = request.error ?? transaction.error
        reject(error?.name === 'ConstraintError' ? new DuplicateExerciseError() : error)
      }
    })
    return record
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
