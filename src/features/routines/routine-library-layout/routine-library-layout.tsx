import { Outlet } from 'react-router'
import { useRoutineLibraryState } from '../hooks/use-routine-library-state'

export function RoutineLibraryLayout() {
  const context = useRoutineLibraryState()

  return <Outlet context={context} />
}
