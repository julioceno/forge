import { exerciseSchema, normalizeExerciseName, type ExerciseInput, type RegisteredExercise } from '../features/exercises/exercise-schema'

const databaseName = 'forge'
const storeName = 'exercises'

type StoredExercise = RegisteredExercise & { normalizedName: string }

function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)

    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(storeName, { keyPath: 'id' })
      store.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export async function readExercises(): Promise<RegisteredExercise[]> {
  const db = await openLibrary()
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
  const db = await openLibrary()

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
