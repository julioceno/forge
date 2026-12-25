type Migration = (database: IDBDatabase, transaction: IDBTransaction) => void

// Cada entrada representa uma versão, começando em 1. Acrescente novas migrações ao final.
const migrations: readonly Migration[] = [
  (database) => {
    const exercises = database.createObjectStore('exercises', { keyPath: 'id' })
    exercises.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
  },
  (database) => {
    database.createObjectStore('routines', { keyPath: 'id' })
  },
  (database) => {
    database.createObjectStore('workoutSession')
    database.createObjectStore('workoutHistory', { keyPath: 'id' })
  },
  (database) => {
    database.createObjectStore('bodyWeights', { keyPath: 'id' })
  },
  (database) => {
    database.createObjectStore('preferences')
  },
]

export class ForgeDatabase {
  static open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('forge', migrations.length)
      let blocked = false

      request.onupgradeneeded = ({ oldVersion }) => {
        const database = request.result
        const transaction = request.transaction
        if (!transaction) throw new Error('Transação de migração indisponível.')

        for (const migrate of migrations.slice(oldVersion)) {
          migrate(database, transaction)
        }
      }

      request.onblocked = () => {
        blocked = true
        reject(new Error('Feche outra aba do Forge e tente novamente.'))
      }

      request.onerror = () => reject(request.error)

      request.onsuccess = () => {
        const database = request.result
        if (blocked) {
          database.close()
          return
        }

        database.onversionchange = () => database.close()
        resolve(database)
      }
    })
  }
}
