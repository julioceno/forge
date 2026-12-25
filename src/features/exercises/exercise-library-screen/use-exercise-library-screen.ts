import { useAppNavigate } from '../../../app/use-app-navigate'
import { useEffect, useRef } from 'react'
import { useRouteQuery } from '../../../app/use-route-query'
import { useExerciseLibrary } from '../hooks/use-exercise-library'
import { exerciseGroup, filterExercises } from '../exercise-search/exercise-search'

export function useExerciseLibraryScreen() {
  const { exercises, status, retry, savedId, dismissSaved, dismissEdited } = useExerciseLibrary()
  const navigate = useAppNavigate()
  const [params, setParams] = useRouteQuery()
  const handledSave = useRef<string | undefined>(undefined)
  const query = params.get('q') ?? ''
  const group = exerciseGroup(params.get('grupo'))
  const shown = filterExercises(exercises, query, group)

  useEffect(() => {
    if (!savedId || handledSave.current === savedId) return
    handledSave.current = savedId
    setParams({})
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
  }, [savedId, setParams])

  function filter(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next)
  }

  function openExercise(path: string) {
    dismissSaved()
    dismissEdited()
    void navigate(path, { state: { fromExerciseList: true } })
  }

  function clearFilters() {
    setParams({})
  }

  return {
    exercises, status, retry, savedId, dismissSaved, query, group, shown, filter,
    openExercise, clearFilters,
  }
}
