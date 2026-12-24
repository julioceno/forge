import { useOutletContext } from 'react-router'
import type { RoutineLibrary } from './use-routine-library-state'

export function useRoutineLibrary() {
  return useOutletContext<RoutineLibrary>()
}

