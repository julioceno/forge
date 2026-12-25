import { useAppNavigate } from '../../../app/use-app-navigate'
import { useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { ExerciseInRoutineError } from '../../../storage/exercise-library'
import { useExerciseLibrary } from '../hooks/use-exercise-library'

export function useExerciseDetailsScreen() {
  const { exerciseId } = useParams()
  const { exercises, status, retry, remove, editedId, dismissEdited } = useExerciseLibrary()
  const [deleteError, setDeleteError] = useState('')
  const navigate = useAppNavigate()
  const location = useLocation()
  const exercise = exercises.find((item) => item.id === exerciseId)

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

  async function deleteExercise() {
    if (!exercise) return
    try {
      await remove(exercise.id)
      dismissEdited()
      void navigate('/app/exercicios', { replace: true, state: { exerciseDeleted: true } })
    } catch (error) {
      setDeleteError(error instanceof ExerciseInRoutineError
        ? 'Este exercício está vinculado a uma ficha. Remova-o da ficha antes de excluí-lo.'
        : 'Não foi possível excluir o exercício.')
      throw error
    }
  }

  return { exercise, status, retry, back, edit, editedId, dismissEdited, deleteError, deleteExercise }
}
