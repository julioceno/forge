import { routineSchema, type Routine, type RoutineInput } from '../features/routines/routine-schema'
import { ForgeDatabase } from './forge-database'

export async function readRoutines(): Promise<Routine[]> {
  const db = await ForgeDatabase.open()
  try {
    const items = await new Promise<Routine[]>((resolve, reject) => {
      const request = db.transaction('routines').objectStore('routines').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return items.sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt))
  } finally {
    db.close()
  }
}

export async function saveRoutine(input: RoutineInput, existingId?: string): Promise<Routine> {
  const values = routineSchema.parse(input)
  const db = await ForgeDatabase.open()
  try {
    return await new Promise<Routine>((resolve, reject) => {
      const transaction = db.transaction(['exercises', 'routines'], 'readwrite')
      const library = transaction.objectStore('exercises')
      const routines = transaction.objectStore('routines')
      let saved: Routine
      let error: Error | undefined

      for (const { exerciseId } of values.exercises) {
        const request = library.getKey(exerciseId)
        request.onsuccess = () => {
          if (request.result === undefined) {
            error = new Error('Exercício indisponível.')
            transaction.abort()
          }
        }
      }

      if (existingId) {
        const request = routines.get(existingId)
        request.onsuccess = () => {
          const existing = request.result as Routine | undefined
          if (!existing) {
            error = new Error('Ficha indisponível.')
            transaction.abort()
            return
          }
          saved = { ...values, id: existing.id, createdAt: existing.createdAt, updatedAt: Date.now() }
          routines.put(saved)
        }
      } else {
        saved = { ...values, id: crypto.randomUUID(), createdAt: Date.now() }
        routines.add(saved)
      }

      transaction.oncomplete = () => resolve(saved)
      transaction.onabort = () => reject(error ?? transaction.error)
    })
  } finally {
    db.close()
  }
}

export async function deleteRoutine(id: string): Promise<void> {
  const db = await ForgeDatabase.open()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('routines', 'readwrite')
      transaction.objectStore('routines').delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}
