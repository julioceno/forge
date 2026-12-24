import { useAppNavigate } from '../../../app/use-app-navigate'
import { useLocation, useParams } from 'react-router'
import { useRoutineLibrary } from '../hooks/use-routine-library'

export function useRoutineDetails() {
  const { routineId } = useParams()
  const { routines, exercises, status, retry } = useRoutineLibrary()
  const routine = routines.find(({ id }) => id === routineId)
  const navigate = useAppNavigate()
  const location = useLocation()

  function back() {
    if (location.state?.fromRoutineList) void navigate(-1)
    else void navigate('/app/fichas', { replace: true })
  }

  const items = routine?.exercises.map((item) => ({
    ...item,
    exercise: exercises.find(({ id }) => id === item.exerciseId),
    reps: item.repsMax === undefined ? item.repsMin : `${item.repsMin}–${item.repsMax}`,
  })) ?? []

  function edit() {
    if (routine) void navigate(`/app/fichas/${routine.id}/editar`, { state: { fromRoutineDetails: true } })
  }

  return { routine, status, retry, items, back, edit }
}
