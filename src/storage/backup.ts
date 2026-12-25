import { backupSchema, type ForgeBackup } from '../features/settings/backup/backup-schema'
import { normalizeExerciseName } from '../features/exercises/exercise-schema'
import { ForgeDatabase } from './forge-database'
import { resolveWeeklyGoal, weeklyGoalKey } from './weekly-goal'

const stores = ['exercises', 'routines', 'workoutHistory', 'bodyWeights', 'preferences', 'workoutSession']

/** Read all stores from the same consistent IndexedDB snapshot. */
export async function createBackup(): Promise<ForgeBackup> {
  const db = await ForgeDatabase.open()
  try {
    return await new Promise<ForgeBackup>((resolve, reject) => {
      const tx = db.transaction(stores, 'readonly')
      const exercises = tx.objectStore('exercises').getAll()
      const routines = tx.objectStore('routines').getAll()
      const history = tx.objectStore('workoutHistory').getAll()
      const bodyWeights = tx.objectStore('bodyWeights').getAll()
      const goal = tx.objectStore('preferences').get(weeklyGoalKey)
      const active = tx.objectStore('workoutSession').get('active')
      tx.oncomplete = () => {
        if (active.result) return reject(new Error('Finalize o treino em andamento antes de gerar um backup.'))
        const result = backupSchema.safeParse({
          format: 'forge-backup', version: 1, createdAt: Date.now(),
          exercises: exercises.result, routines: routines.result, history: history.result,
          bodyWeights: bodyWeights.result, weeklyGoal: resolveWeeklyGoal(goal.result),
        })
        if (!result.success) return reject(new Error('Não foi possível validar os dados locais. Nenhum dado foi alterado.'))
        resolve(result.data)
      }
      tx.onabort = () => reject(tx.error ?? new Error('Não foi possível ler os dados.'))
    })
  } finally { db.close() }
}

/** All deletions and writes commit together. An invalid file or aborted
 * transaction leaves the entire current library unchanged. */
export async function restoreBackup(input: ForgeBackup): Promise<void> {
  const backup = backupSchema.parse(input)
  const db = await ForgeDatabase.open()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite')
      let reason: Error | undefined
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(reason ?? new Error('Não foi possível restaurar. Seus dados continuam intactos.'))
      const active = tx.objectStore('workoutSession').get('active')
      active.onsuccess = () => {
        if (active.result) {
          reason = new Error('Finalize o treino em andamento antes de restaurar.')
          tx.abort()
          return
        }
        const data = [
          ['exercises', backup.exercises.map((item) => ({ ...item, normalizedName: normalizeExerciseName(item.name) }))],
          ['routines', backup.routines],
          ['workoutHistory', backup.history],
          ['bodyWeights', backup.bodyWeights],
        ] as const
        try {
          for (const [name, records] of data) {
            const store = tx.objectStore(name)
            store.clear()
            for (const record of records) store.add(record)
          }
          const preferences = tx.objectStore('preferences')
          preferences.put(backup.weeklyGoal, weeklyGoalKey)
          preferences.put('complete', 'onboarding')
        } catch {
          reason = new Error('Não foi possível restaurar. Seus dados continuam intactos.')
          tx.abort()
        }
      }
    })
  } finally { db.close() }
}
