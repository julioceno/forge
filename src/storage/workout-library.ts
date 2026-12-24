import type { Session, WorkoutRecord } from '../features/workouts/workout-model'
import { ForgeDatabase } from './forge-database'

const activeStore = 'workoutSession'
const historyStore = 'workoutHistory'
const activeKey = 'active'

async function transact<T>(
  stores: string[],
  mode: IDBTransactionMode,
  execute: (transaction: IDBTransaction, result: (value: T) => void, abort: (error: Error) => void) => void,
): Promise<T> {
  const database = await ForgeDatabase.open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(stores, mode)
      let result: T
      let error: Error | undefined
      transaction.oncomplete = () => resolve(result)
      transaction.onabort = () => reject(error ?? transaction.error)
      execute(transaction, (value) => { result = value }, (cause) => {
        error = cause
        transaction.abort()
      })
    })
  } finally {
    database.close()
  }
}

export function readWorkoutData() {
  return transact<{ session?: Session; history: WorkoutRecord[] }>(
    [activeStore, historyStore],
    'readonly',
    (transaction, result) => {
      const active = transaction.objectStore(activeStore).get(activeKey)
      const history = transaction.objectStore(historyStore).getAll()
      history.onsuccess = () => result({ session: active.result, history: history.result })
    },
  )
}

// Compare the last persisted revision inside the same transaction as the write.
export function writeSession(expected: Session | undefined, next?: Session, record?: WorkoutRecord) {
  return transact<Session | undefined>([activeStore, historyStore], 'readwrite', (transaction, result, abort) => {
    const store = transaction.objectStore(activeStore)
    const request = store.get(activeKey)
    request.onsuccess = () => {
      const current = request.result as Session | undefined
      if (current?.id !== expected?.id || current?.version !== expected?.version) {
        abort(new Error('A sessão foi alterada em outra aba.'))
        return
      }

      if (next) store.put(next, activeKey)
      else store.delete(activeKey)
      if (record) transaction.objectStore(historyStore).add(record)
      result(next)
    }
  })
}

export function writeWorkoutRecord(record: WorkoutRecord, editing: boolean) {
  return transact<void>([historyStore], 'readwrite', (transaction, result, abort) => {
    const history = transaction.objectStore(historyStore)
    if (!editing) {
      history.add(record)
      result()
      return
    }
    const existing = history.getKey(record.id)
    existing.onsuccess = () => {
      if (existing.result === undefined) {
        abort(new Error('Treino indisponível.'))
        return
      }
      history.put(record)
      result()
    }
  })
}

export function deleteWorkoutRecord(id: string) {
  return transact<void>([historyStore], 'readwrite', (transaction, result) => {
    transaction.objectStore(historyStore).delete(id)
    result()
  })
}
