import { ForgeDatabase } from './forge-database'

export type BodyWeight = { id: string; date: string; kg: number }

async function operate<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore, done: (value: T) => void) => void) {
  const database = await ForgeDatabase.open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction('bodyWeights', mode)
      let value: T
      transaction.oncomplete = () => resolve(value)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
      action(transaction.objectStore('bodyWeights'), (result) => { value = result })
    })
  } finally {
    database.close()
  }
}

export function readBodyWeights() {
  return operate<BodyWeight[]>('readonly', (store, done) => {
    const request = store.getAll()
    request.onsuccess = () => done(request.result)
  })
}

export function saveBodyWeight(value: BodyWeight) {
  return operate<void>('readwrite', (store, done) => { store.put(value); done() })
}

export function removeBodyWeight(id: string) {
  return operate<void>('readwrite', (store, done) => { store.delete(id); done() })
}
