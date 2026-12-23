import { Outlet, useOutletContext } from 'react-router'
import { useRoutineLibraryState, type RoutineLibrary } from './use-routine-library-state'

export function useRoutineLibrary() {
  return useOutletContext<RoutineLibrary>()
}

export function RoutineLibraryLayout() {
  const context = useRoutineLibraryState()

  return <Outlet context={context} />
}
