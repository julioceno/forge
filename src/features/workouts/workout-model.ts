import type { ExerciseInput, RegisteredExercise } from '../exercises/exercise-schema'
import type { Routine, RoutineExercise } from '../routines/routine-schema'

export type WorkoutSet = { id: string; reps: number; weightKg?: number; done: boolean }
export type WorkoutExercise = ExerciseInput & {
  id: string
  exerciseId: string
  restSeconds?: number
  planned: { count: number; reps: number; maxReps?: number; weightKg?: number }
  sets: WorkoutSet[]
  skipped?: boolean
}

type WorkoutData = {
  id: string
  routineId?: string
  name: string
  performedAt: number
  dateOnly?: boolean
  notes?: string
  exercises: WorkoutExercise[]
}

export type RestTimer = { duration: number; remaining: number; endsAt?: number }
export type Session = WorkoutData & {
  version: number
  elapsed: number
  runningSince?: number
  phase: 'active' | 'paused' | 'review'
  resumeAfterReview?: boolean
  durationOverride?: number
  selected?: string
  rest?: RestTimer
}
export type WorkoutRecord = WorkoutData & { origin: 'session' | 'manual'; duration?: number }

export function newSet(planned: WorkoutExercise['planned']): WorkoutSet {
  return { id: crypto.randomUUID(), reps: planned.reps, weightKg: planned.weightKg, done: false }
}

export function snapshotExercise(exercise: RegisteredExercise, plan?: RoutineExercise): WorkoutExercise {
  const planned = { count: plan?.sets ?? 3, reps: plan?.repsMin ?? 10, maxReps: plan?.repsMax, weightKg: plan?.weightKg }
  return {
    id: crypto.randomUUID(),
    exerciseId: exercise.id,
    name: exercise.name,
    muscle: exercise.muscle,
    equipment: exercise.equipment,
    restSeconds: plan?.restSeconds,
    planned,
    sets: Array.from({ length: planned.count }, () => newSet(planned)),
  }
}

export function makeWorkout(exercises: RegisteredExercise[], routine?: Routine): WorkoutData {
  return {
    id: crypto.randomUUID(),
    routineId: routine?.id,
    name: routine?.name ?? '',
    performedAt: Date.now(),
    exercises: routine?.exercises.map((plan) => {
      const exercise = exercises.find(({ id }) => id === plan.exerciseId)
      if (!exercise) throw new Error('A ficha contém um exercício indisponível.')
      return snapshotExercise(exercise, plan)
    }) ?? [],
  }
}

export function elapsedTime(session: Session, now = Date.now()) {
  return session.elapsed + (session.runningSince === undefined ? 0 : Math.max(0, now - session.runningSince))
}

export function restRemaining(rest: RestTimer, now = Date.now()) {
  return rest.endsAt === undefined ? rest.remaining : Math.max(0, rest.endsAt - now)
}

export function freezeSession(session: Session, phase: 'paused' | 'review'): Session {
  const now = Date.now()
  return {
    ...session,
    elapsed: elapsedTime(session, now),
    runningSince: undefined,
    phase,
    resumeAfterReview: phase === 'review' && session.phase === 'active',
    rest: session.rest && { ...session.rest, remaining: restRemaining(session.rest, now), endsAt: undefined },
  }
}

export function resumeSession(session: Session): Session {
  return { ...session, phase: 'active', runningSince: Date.now(), resumeAfterReview: undefined }
}

export function updateExercise<T extends WorkoutData>(workout: T, id: string, update: (exercise: WorkoutExercise) => WorkoutExercise): T {
  return { ...workout, exercises: workout.exercises.map((exercise) => exercise.id === id ? update(exercise) : exercise) }
}

export function moveExercise<T extends WorkoutData>(workout: T, from: number, to: number): T {
  const exercises = [...workout.exercises]
  const [exercise] = exercises.splice(from, 1)
  if (!exercise) return workout
  exercises.splice(to, 0, exercise)
  return { ...workout, exercises }
}

export function completed(exercise: WorkoutExercise) {
  return exercise.sets.length > 0 && exercise.sets.every((set) => set.done)
}

export function workoutTotals(exercises: WorkoutExercise[]) {
  const done = exercises.flatMap((exercise) => exercise.sets.filter((set) => set.done))
  return {
    exercises: exercises.filter((exercise) => exercise.sets.some((set) => set.done)).length,
    sets: done.length,
    volume: done.reduce((total, set) => total + (set.weightKg ?? 0) * set.reps, 0),
  }
}

export function realizedRecord(workout: WorkoutRecord): WorkoutRecord {
  const name = workout.name.trim()
  const exercises = workout.exercises
    .map((exercise) => ({ ...exercise, skipped: undefined, sets: exercise.sets.filter((set) => set.done) }))
    .filter((exercise) => exercise.sets.length)
  if (!name || !exercises.length) throw new Error('Informe um nome e conclua pelo menos uma série.')
  return { ...workout, name, exercises }
}
