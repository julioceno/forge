import { useAppNavigate } from '../../../app/use-app-navigate'
import { useEffect, useRef, useState } from 'react'
import { useRouteQuery } from '../../../app/use-route-query'
import { normalizeExerciseName } from '../../exercises/exercise-schema'
import { useRoutineLibrary } from '../hooks/use-routine-library'

export function useRoutineLibraryScreen() {
  const { routines, status, retry, notice, dismissNotice, remove } = useRoutineLibrary()
  const navigate = useAppNavigate()
  const [params, setParams] = useRouteQuery()
  const handled = useRef<typeof notice>(undefined)
  const title = useRef<HTMLHeadingElement>(null)
  const menuTrigger = useRef<HTMLButtonElement | null>(null)
  const [candidate, setCandidate] = useState<{ id: string; name: string }>()
  const query = params.get('q') ?? ''
  const shown = routines.filter((routine) => normalizeExerciseName(routine.name).includes(normalizeExerciseName(query)))

  useEffect(() => {
    if (!notice || notice.kind === 'deleted' || handled.current === notice) return
    handled.current = notice
    setParams({})
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
  }, [notice, setParams])

  function open(path: string) {
    dismissNotice()
    void navigate(path, { state: { fromRoutineList: true } })
  }

  function updateQuery(value: string) {
    setParams(value ? { q: value } : {})
  }

  function updateToast(next: boolean) {
    if (!next) dismissNotice()
  }

  async function confirmDelete() {
    if (candidate) await remove(candidate.id)
  }

  function restoreFocus(event: Event) {
    event.preventDefault()
    const target = menuTrigger.current?.isConnected ? menuTrigger.current : title.current
    target?.focus({ preventScroll: true })
  }

  function requestDelete(routine: { id: string; name: string }, trigger: HTMLButtonElement | null, showConfirmation: () => void) {
    menuTrigger.current = trigger
    setCandidate(routine)
    showConfirmation()
  }

  return {
    routines, status, retry, notice, title, query, shown, candidate, open, updateQuery,
    updateToast, confirmDelete, restoreFocus, requestDelete,
  }
}
