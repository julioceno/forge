import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useExerciseLibrary } from '../hooks/use-exercise-library'
import { exerciseGroup, filterExercises } from '../exercise-search/exercise-search'

export function useExerciseLibraryScreen() {
  const { exercises, status, retry, savedId, dismissSaved } = useExerciseLibrary()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const handledSave = useRef<string | undefined>(undefined)
  const query = params.get('q') ?? ''
  const group = exerciseGroup(params.get('grupo'))
  const shown = filterExercises(exercises, query, group)

  useEffect(() => {
    if (!savedId || handledSave.current === savedId) return
    handledSave.current = savedId
    setParams({}, { replace: true })
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
  }, [savedId, setParams])

  function filter(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function openExercise(path: string) {
    dismissSaved()
    void navigate(path, { state: { fromExerciseList: true } })
  }

  function clearFilters() {
    setParams({}, { replace: true })
  }

  return {
    exercises, status, retry, savedId, dismissSaved, query, group, shown, filter,
    openExercise, clearFilters,
  }
}
