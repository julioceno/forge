import { useAppNavigate } from '../../../app/use-app-navigate'
import { useState } from 'react'
import { useParams } from 'react-router'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import { completed, freezeSession, moveExercise, resumeSession, snapshotExercise, updateExercise, type WorkoutExercise } from '../workout-model'
import { useWorkout } from './use-workout'

export function useSessionScreen() {
  const { session, ready, busy, update, close } = useWorkout()
  const { workoutExerciseId } = useParams()
  const navigate = useAppNavigate()
  const [reorder, setReorder] = useState(false)
  const [reviewEditing, setReviewEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [manual, setManual] = useState(false)

  const exercises = session?.exercises ?? []
  const index = exercises.findIndex(({ id }) => id === workoutExerciseId)
  const exercise = exercises[index]
  const previous = exercises[index - 1]
  const next = exercises[index + 1]
  const performed = exercises.filter((item) => !item.skipped)
  const count = performed.filter(completed).length
  const completedSets = performed.reduce((total, item) => total + item.sets.filter(({ done }) => done).length, 0)
  const totalSets = exercises.reduce((total, item) => total + item.sets.length, 0)
  const progress = totalSets ? Math.round(completedSets / totalSets * 100) : 0

  function open(item: WorkoutExercise) {
    update((value) => ({ ...value, selected: item.id }))
    void navigate(`/app/treino/${item.id}`, { state: { forgeDirection: index >= 0 && exercises.findIndex(({ id }) => id === item.id) < index ? 'back' : 'forward' } })
  }

  function exit(pause: boolean) {
    if (pause) update((value) => freezeSession(value, 'paused'))
    void navigate('/app')
  }

  function resume() {
    if (!session) return
    update(resumeSession)
    const last = exercises.find(({ id }) => id === session.selected)
    if (last) open(last)
  }

  function review() {
    update((value) => value.phase === 'review' ? value : freezeSession(value, 'review'))
    setReviewEditing(false)
    setManual(false)
    void navigate('/app/treino')
  }

  function leaveReview() {
    update((value) => value.resumeAfterReview ? resumeSession(value) : { ...value, phase: 'paused' })
    setReviewEditing(false)
  }

  async function finalize(save: boolean) {
    const result = await close(save)
    if (typeof result === 'string') await navigate(`/app/historico/${result}?salvo=1`, { replace: true })
    else if (result) await navigate('/app', { replace: true })
    return Boolean(result)
  }

  function add(item: RegisteredExercise) {
    const newItem = snapshotExercise(item)
    update((value) => ({ ...value, exercises: [...value.exercises, newItem] }))
    if (session?.phase === 'review') {
      setReviewEditing(true)
      setManual(true)
    }
    open(newItem)
  }

  function remove(id: string) {
    update((value) => ({
      ...value,
      selected: value.selected === id ? undefined : value.selected,
      exercises: value.exercises.filter((item) => item.id !== id),
    }))
    if (exercise?.id === id) void navigate('/app/treino')
  }

  function replace(id: string, item: RegisteredExercise) {
    const replacement = snapshotExercise(item)
    update((value) => updateExercise(value, id, () => ({ ...replacement, id })))
  }

  return {
    session, ready, busy, update, exercises, exercise, previous, next, count, completedSets, totalSets, progress, open, exit, resume, review,
    leaveReview, finalize, add, remove, replace, reorder, setReorder, reviewEditing, setReviewEditing, manual, setManual, adding, setAdding,
    overview: () => void navigate('/app/treino'),
    change: (item: WorkoutExercise) => update((value) => updateExercise(value, item.id, () => item)),
    move: (from: number, to: number) => update((value) => moveExercise(value, from, to)),
  }
}
