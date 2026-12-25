import { ForgeDatabase } from './forge-database'

export const weeklyGoalKey = 'weeklyGoal'
const legacyKey = 'forge-weekly-goal'

function validGoal(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 7
}

/** The null preference represents an explicitly removed goal. Only absent keys
 * fall back to the value saved by older versions in localStorage. */
export function resolveWeeklyGoal(stored: unknown): number | null {
  if (stored !== undefined) return validGoal(stored) ? stored : null
  try {
    const legacy = Number(localStorage.getItem(legacyKey))
    return validGoal(legacy) ? legacy : null
  } catch { return null }
}

export async function readWeeklyGoal(): Promise<number | undefined> {
  const db = await ForgeDatabase.open()
  try {
    return await new Promise<number | undefined>((resolve, reject) => {
      const transaction = db.transaction('preferences', 'readonly')
      const request = transaction.objectStore('preferences').get(weeklyGoalKey)
      transaction.oncomplete = () => resolve(resolveWeeklyGoal(request.result) ?? undefined)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally { db.close() }
}

export async function writeWeeklyGoal(goal?: number): Promise<void> {
  if (goal !== undefined && !validGoal(goal)) throw new Error('Meta semanal inválida.')
  const db = await ForgeDatabase.open()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('preferences', 'readwrite')
      transaction.objectStore('preferences').put(goal ?? null, weeklyGoalKey)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })
  } finally { db.close() }
}
