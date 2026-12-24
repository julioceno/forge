import { useNavigate, useParams } from 'react-router'
import { useRoutineLibrary } from '../hooks/use-routine-library'

export function useEditRoutineScreen() {
  const { routineId } = useParams()
  const { routines, status, retry } = useRoutineLibrary()
  const navigate = useNavigate()
  const routine = routines.find(({ id }) => id === routineId)

  function back() {
    void navigate('/app/fichas', { replace: true })
  }

  return { status, retry, routine, back }
}
