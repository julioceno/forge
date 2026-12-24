import { useState } from 'react'
import type { RegisteredExercise } from '../../exercises/exercise-schema'

export function useReplaceExercise() {
  const [candidate, setCandidate] = useState<RegisteredExercise>()
  return { candidate, setCandidate }
}
