import { useAppNavigate } from '../../../app/use-app-navigate'
import { useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { ExerciseInRoutineError } from '../../../storage/exercise-library'
import type { BottomSheetControls } from '../../../components/forge/overlays/use-bottom-sheet'
import { useExerciseLibrary } from '../hooks/use-exercise-library'

export function useExerciseDetailsScreen() {
  const { exerciseId } = useParams()
  const { exercises, status, retry, remove, editedId, dismissEdited } = useExerciseLibrary()
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const busy = useRef(false)
  const actionsSheet = useRef<BottomSheetControls>(null)
  const deleteSheet = useRef<BottomSheetControls>(null)
  const actionsTrigger = useRef<HTMLButtonElement>(null)

  function restoreActionFocus(event: Event) {
    event.preventDefault()
    actionsTrigger.current?.focus()
  }

  const canDismissDelete = () => !busy.current
  const navigate = useAppNavigate()
  const location = useLocation()
  const exercise = exercises.find((item) => item.id === exerciseId)

  const showActions = !!exercise && status === 'ready'

  function requestDelete() {
    actionsSheet.current?.finishThen(() => {
      setDeleteError('')
      deleteSheet.current?.open()
    })
  }

  function requestEdit() {
    actionsSheet.current?.finishThen(edit)
  }

  function back() {
    dismissEdited()
    if (location.state?.fromExerciseList) void navigate(-1)
    else void navigate('/app/exercicios', { replace: true })
  }

  function edit() {
    if (!exercise) return
    dismissEdited()
    void navigate(`/app/exercicios/${exercise.id}/editar`, { state: { fromExerciseDetails: true } })
  }

  async function confirmDeleteExercise() {
    if (!exercise || busy.current) return
    busy.current = true
    setDeleting(true)
    setDeleteError('')
    try {
      await remove(exercise.id)
      deleteSheet.current?.finishThen(completeDelete)
    } catch (error) {
      setDeleteError(error instanceof ExerciseInRoutineError
        ? 'Este exercício está vinculado a uma ficha. Remova-o da ficha antes de excluí-lo.'
        : 'Não foi possível excluir o exercício.')
    } finally {
      busy.current = false
      setDeleting(false)
    }
  }

  function completeDelete() {
    dismissEdited()
    void navigate('/app/exercicios', { replace: true, state: { exerciseDeleted: true } })
  }

  return {
    exercise, status, retry, back, editedId, dismissEdited, deleteError, confirmDeleteExercise, deleting, showActions,
    requestEdit, requestDelete, actionsSheet, deleteSheet, actionsTrigger, restoreActionFocus, canDismissDelete,
  }
}
