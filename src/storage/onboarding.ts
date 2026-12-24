import { exerciseSchema, normalizeExerciseName } from '../features/exercises/exercise-schema'
import { starterExercises } from '../features/onboarding/starter-exercises'
import { ForgeDatabase } from './forge-database'

export type LibraryChoice = 'starter' | 'empty'
export type OnboardingProgress = { step: 1 | 2 | 3; choice: LibraryChoice }
export type OnboardingState = OnboardingProgress | 'complete'

const key = 'onboarding'
const dataStores = ['exercises', 'routines', 'workoutSession', 'workoutHistory', 'bodyWeights']

async function transact<T>(
  stores: string[],
  perform: (transaction: IDBTransaction, result: (value: T) => void) => void,
): Promise<T> {
  const db = await ForgeDatabase.open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(['preferences', ...stores], 'readwrite')
      let value: T
      transaction.oncomplete = () => resolve(value)
      transaction.onabort = () => reject(transaction.error ?? new Error('Operação cancelada.'))
      perform(transaction, (next) => { value = next })
    })
  } finally {
    db.close()
  }
}

/** A conta local já existente não deve passar novamente pelas boas-vindas. */
export function readOnboarding() {
  let hasGoal = false
  try { hasGoal = localStorage.getItem('forge-weekly-goal') !== null } catch { /* IndexedDB continua sendo a fonte principal. */ }
  return transact<OnboardingState>(dataStores, (transaction, done) => {
    const preferences = transaction.objectStore('preferences')
    const saved = preferences.get(key)
    const counts = dataStores.map((name) => transaction.objectStore(name).count())
    counts[counts.length - 1].onsuccess = () => {
      const state = saved.result as OnboardingState | undefined
      if (state === 'complete') return done('complete')
      if (counts.some((count) => count.result > 0) || hasGoal) {
        preferences.put('complete', key)
        done('complete')
      } else {
        done(state ?? { step: 1, choice: 'starter' })
      }
    }
  })
}

export function saveOnboardingProgress(progress: OnboardingProgress) {
  return transact<OnboardingState>([], (transaction, done) => {
    const preferences = transaction.objectStore('preferences')
    const current = preferences.get(key)
    current.onsuccess = () => {
      if (current.result === 'complete') return done('complete')
      preferences.put(progress, key)
      done(progress)
    }
  })
}

/** A biblioteca inicial e a conclusão são gravadas juntas, ou nenhuma delas é.
 * A chave única existente impede duplicatas, inclusive entre abas. */
export function completeOnboarding(choice: LibraryChoice) {
  const records = choice === 'starter' ? starterExercises.map((input) => {
    const exercise = exerciseSchema.parse(input)
    return { ...exercise, normalizedName: normalizeExerciseName(exercise.name), id: crypto.randomUUID(), createdAt: Date.now() }
  }) : []
  return transact<void>(['exercises'], (transaction, done) => {
    const preferences = transaction.objectStore('preferences')
    const current = preferences.get(key)
    current.onsuccess = () => {
      if (current.result === 'complete') return done()
      const store = transaction.objectStore('exercises')
      const index = store.index('exerciseIdentity')
      for (const record of records) {
        const existing = index.getKey([record.normalizedName, record.muscle, record.equipment])
        existing.onsuccess = () => {
          if (existing.result === undefined) store.add(record)
        }
      }
      preferences.put('complete', key)
      done()
    }
  })
}
