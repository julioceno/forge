import { useParams } from 'react-router'
import { useAppNavigate } from '../../../app/use-app-navigate'
import { useExerciseLibrary } from '../hooks/use-exercise-library'

export function useEditExerciseScreen() {
  const { exerciseId } = useParams()
  const { exercises, status, retry } = useExerciseLibrary()
  const navigate = useAppNavigate()
  const exercise = exercises.find(({ id }) => id === exerciseId)

  function back() {
    void navigate('/app/exercicios', { replace: true })
  }

  return { exercise, status, retry, back }
}
