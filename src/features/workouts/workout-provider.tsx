import { createContext, useContext, type ReactNode } from 'react'
import { FeedbackBanner } from '../../components/forge/feedback/feedback-banner'
import { useWorkoutState } from './use-workout-state'

const WorkoutContext = createContext<ReturnType<typeof useWorkoutState> | null>(null)

export function useWorkout() {
  const context = useContext(WorkoutContext)
  if (!context) throw new Error('WorkoutProvider ausente.')
  return context
}

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const state = useWorkoutState()
  return (
    <WorkoutContext.Provider value={state}>
      {state.error && (
        <div className="fixed inset-x-4 top-[calc(env(safe-area-inset-top)+4.5rem)] z-40 mx-auto max-w-md">
          <FeedbackBanner variant="error" title="Falha no armazenamento" description={state.error}
            action={{ label: 'Tentar novamente', onClick: state.retry }} />
        </div>
      )}
      {children}
    </WorkoutContext.Provider>
  )
}
