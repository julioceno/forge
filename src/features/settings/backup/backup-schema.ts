import * as z from 'zod/mini'
import { exerciseSchema, normalizeExerciseName } from '../../exercises/exercise-schema'
import { routineSchema } from '../../routines/routine-schema'

const id = z.string().check(z.minLength(1))
const timestamp = z.number().check(z.minimum(0), z.maximum(8640000000000000))
const nonNegative = z.number().check(z.minimum(0))
const positive = z.int().check(z.minimum(1))
const uniqueIds = <T extends { id: string }>(items: T[]) => new Set(items.map((item) => item.id)).size === items.length

const exercise = z.object({ ...exerciseSchema.shape, id, createdAt: timestamp })
const routine = z.intersection(routineSchema, z.object({ id, createdAt: timestamp, updatedAt: z.optional(timestamp) }))
const workoutSet = z.object({
  id, reps: positive, weightKg: z.optional(nonNegative), done: z.boolean(),
})
const workoutExercise = z.object({
  ...exerciseSchema.shape, id, exerciseId: id, restSeconds: z.optional(nonNegative),
  planned: z.object({ count: positive, reps: positive, maxReps: z.optional(positive), weightKg: z.optional(nonNegative) }),
  sets: z.array(workoutSet).check(z.minLength(1), z.refine(uniqueIds)),
  skipped: z.optional(z.boolean()),
}).check(z.refine((item) => item.planned.maxReps === undefined || item.planned.maxReps >= item.planned.reps))
const workout = z.object({
  id, routineId: z.optional(id), name: z.string().check(z.trim(), z.minLength(1)),
  performedAt: timestamp, dateOnly: z.optional(z.boolean()), notes: z.optional(z.string()),
  exercises: z.array(workoutExercise).check(z.minLength(1), z.refine(uniqueIds)),
  origin: z.enum(['session', 'manual']),
  duration: z.optional(nonNegative),
})
const bodyWeight = z.object({
  id, date: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/), z.refine((date) => {
    const parsed = new Date(date + 'T00:00:00Z')
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
  })),
  kg: z.number().check(z.gt(0), z.maximum(500)),
})

export const backupSchema = z.object({
  format: z.literal('forge-backup'),
  version: z.literal(1),
  createdAt: timestamp,
  exercises: z.array(exercise).check(z.refine(uniqueIds)),
  routines: z.array(routine).check(z.refine(uniqueIds)),
  history: z.array(workout).check(z.refine(uniqueIds)),
  bodyWeights: z.array(bodyWeight).check(z.refine(uniqueIds)),
  weeklyGoal: z.nullable(z.int().check(z.minimum(1), z.maximum(7))),
}).check(z.refine((backup) => {
  const ids = new Set(backup.exercises.map((item) => item.id))
  const identities = new Set(backup.exercises.map((item) => JSON.stringify([normalizeExerciseName(item.name), item.muscle, item.equipment])))
  // Historical snapshots may legitimately reference an exercise or a routine
  // that no longer exists. Only the live routine library requires its targets.
  return identities.size === backup.exercises.length
    && backup.routines.every((item) => item.exercises.every((entry) => ids.has(entry.exerciseId)))
}))

export type ForgeBackup = z.infer<typeof backupSchema>

export async function readBackupFile(file: File): Promise<ForgeBackup> {
  if (file.size > 64 * 1024 * 1024) throw new Error('Arquivo muito grande. O limite é 64 MB.')
  let content: unknown
  try { content = JSON.parse(await file.text()) } catch { throw new Error('O arquivo não contém um backup JSON válido.') }
  const result = backupSchema.safeParse(content)
  if (!result.success) throw new Error('Backup inválido ou de uma versão incompatível. Nenhum dado foi alterado.')
  return result.data
}
