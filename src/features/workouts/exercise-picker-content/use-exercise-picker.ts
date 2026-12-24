import { useEffect, useState, type SubmitEvent } from 'react'
import { saveExercise } from '../../../storage/exercise-library'
import { exerciseSchema, type RegisteredExercise } from '../../exercises/exercise-schema'
import { filterExercises } from '../../exercises/exercise-search/exercise-search'
import { useWorkout } from '../hooks/use-workout'

export function useExercisePicker(onPick: (exercise: RegisteredExercise) => void) {
  const { exercises, refreshLibrary } = useWorkout()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [creating, setCreating] = useState(false)
  const [draft, setDraft] = useState({ name: '', muscle: '', equipment: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void refreshLibrary().catch(() => setError('Não foi possível atualizar a biblioteca.'))
  }, [])

  const parsed = exerciseSchema.safeParse(draft)
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed.success || saving) return
    setSaving(true)
    setError('')
    try {
      onPick(await saveExercise(parsed.data))
    } catch {
      setError('Não foi possível cadastrar. Confira se o exercício já existe.')
    } finally {
      setSaving(false)
    }
  }

  return {
    query, group, setQuery, setGroup, items: filterExercises(exercises, query, group), creating,
    setCreating, draft, setDraft, error, saving, submit, valid: parsed.success,
  }
}
