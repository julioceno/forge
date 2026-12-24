import { useState } from 'react'
import { filterExercises } from '../../exercises/exercise-search/exercise-search'
import { useRoutineLibrary } from '../hooks/use-routine-library'

export function useRoutinePicker(existing: ReadonlySet<string>) {
  const { exercises, status, retry } = useRoutineLibrary()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const shown = filterExercises(exercises, query, group)

  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  const hasExercises = exercises.length > 0
  const items = shown.map((exercise) => ({
    exercise,
    added: existing.has(exercise.id),
    checked: existing.has(exercise.id) || selected.includes(exercise.id),
  }))

  function clearFilters() {
    setGroup('')
    setQuery('')
  }

  return {
    status, retry, query, group, setQuery, setGroup, selected, items, hasExercises,
    clearFilters, toggle,
  }
}
