import { useState } from 'react'
import { newSet, type WorkoutExercise, type WorkoutSet } from '../workout-model'

export function useSetEditor(exercise: WorkoutExercise, onChange: (exercise: WorkoutExercise) => void) {
  const [selected, setSelected] = useState<string>()
  const [expanded, setExpanded] = useState(false)
  const current = exercise.sets.find((set) => set.id === selected)
    ?? exercise.sets.find((set) => !set.done) ?? exercise.sets.at(-1)

  function select(id?: string) {
    setSelected(id)
    setExpanded(false)
  }

  function changeSet(id: string, fields: Partial<WorkoutSet>) {
    onChange({
      ...exercise,
      skipped: false,
      sets: exercise.sets.map((set) => set.id === id ? { ...set, ...fields } : set),
    })
  }

  function changeWeight(id: string, input: string) {
    const raw = input.trim()
    if (raw && !/^\d+(?:[.,]\d+)?$/.test(raw)) return
    const value = Number(raw.replace(',', '.'))
    if (Number.isFinite(value)) changeSet(id, { weightKg: raw ? value : undefined })
  }

  function changeReps(id: string, input: string) {
    if (!/^\d+$/.test(input.trim())) return
    const reps = Number(input)
    if (Number.isSafeInteger(reps) && reps >= 1) changeSet(id, { reps })
  }

  function toggle(set: WorkoutSet) {
    changeSet(set.id, { done: !set.done })
    if (!set.done) select(undefined)
  }

  function remove(id: string) {
    onChange({ ...exercise, sets: exercise.sets.filter((set) => set.id !== id) })
    select(undefined)
  }

  function add() {
    const set = newSet(exercise.planned)
    onChange({ ...exercise, skipped: false, sets: [...exercise.sets, set] })
    select(set.id)
  }

  function redo() {
    const done = exercise.sets.filter((set) => set.done)
    const planned = Array.from({ length: exercise.planned.count }, () => newSet(exercise.planned))
    onChange({ ...exercise, skipped: false, sets: [...done, ...planned] })
    select(planned[0]?.id)
  }

  return { current, select, expanded, setExpanded, changeSet, changeWeight, changeReps, toggle, remove, add, redo }
}
