import { Outlet } from 'react-router'
import { useExerciseLibraryState } from './use-exercise-library-state'

export function ExerciseLibraryLayout() {
  const context = useExerciseLibraryState()
  return <Outlet context={context} />
}
