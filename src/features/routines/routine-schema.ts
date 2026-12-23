import * as z from 'zod/mini'

const positiveInteger = z.int().check(z.minimum(1))
const routineExercise = z.object({
  exerciseId: z.string().check(z.minLength(1)),
  sets: positiveInteger,
  repsMin: positiveInteger,
  repsMax: z.optional(positiveInteger),
  weightKg: z.optional(z.number().check(z.minimum(0))),
  restSeconds: z.optional(z.int().check(z.minimum(0))),
}).check(z.refine((item) => item.repsMax === undefined || item.repsMax >= item.repsMin))

export const routineSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1)),
  description: z.optional(z.string().check(z.trim())),
  exercises: z.array(routineExercise).check(z.minLength(1), z.refine((items) => new Set(items.map((item) => item.exerciseId)).size === items.length)),
})

export type RoutineInput = z.infer<typeof routineSchema>
export type Routine = RoutineInput & { id: string; createdAt: number; updatedAt?: number }
export type RoutineExercise = RoutineInput['exercises'][number]

export type ExerciseDraft = {
  exerciseId: string
  sets: number
  reps: string
  weight: string
  rest: string
}

export function newExerciseDraft(exerciseId: string): ExerciseDraft {
  return { exerciseId, sets: 3, reps: '10', weight: '', rest: '' }
}

export function draftFromExercise(exercise: RoutineExercise): ExerciseDraft {
  return {
    exerciseId: exercise.exerciseId,
    sets: exercise.sets,
    reps: exercise.repsMax === undefined ? String(exercise.repsMin) : `${exercise.repsMin}–${exercise.repsMax}`,
    weight: exercise.weightKg?.toLocaleString('en-US', { useGrouping: false, maximumSignificantDigits: 21 }) ?? '',
    rest: exercise.restSeconds === undefined ? '' : String(exercise.restSeconds),
  }
}

export function parseExerciseDraft(draft: ExerciseDraft) {
  const reps = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(draft.reps.trim())
  const weight = draft.weight.trim()
  const rest = draft.rest.trim()
  return {
    exerciseId: draft.exerciseId,
    sets: draft.sets,
    repsMin: reps ? Number(reps[1]) : 0,
    repsMax: reps?.[2] ? Number(reps[2]) : undefined,
    weightKg: weight === '' ? undefined : /^\d+(?:[.,]\d+)?$/.test(weight) ? Number(weight.replace(',', '.')) : -1,
    restSeconds: rest === '' ? undefined : /^\d+$/.test(rest) ? Number(rest) : -1,
  }
}

export function exerciseDraftValid(draft: ExerciseDraft) {
  return routineExercise.safeParse(parseExerciseDraft(draft)).success
}
