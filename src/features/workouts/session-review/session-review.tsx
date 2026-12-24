import { Button } from '../../../components/forge/actions/button'
import { Input } from '../../../components/forge/fields/input'
import { completed, elapsedTime } from '../workout-model'
import { WorkoutSummary } from '../workout-summary/workout-summary'
import { FinishWorkoutButton } from '../finish-workout-button/finish-workout-button'
import type { useSessionScreen } from '../hooks/use-session-screen'

type Screen = ReturnType<typeof useSessionScreen>

export function SessionReview({ state }: { state: Screen }) {
  const { session, update, leaveReview, setReviewEditing, setManual } = state
  if (!session) return null
  const duration = session.durationOverride ?? elapsedTime(session)
  return (
    <div className="grid gap-4">
      <WorkoutSummary name={session.name} performedAt={session.performedAt} exercises={session.exercises} duration={duration} />
      {session.exercises.some((item) => !completed(item)) && (
        <p className="text-sm text-text-secondary">Há séries pendentes. O histórico incluirá as séries concluídas.</p>
      )}
      <Input label="Ajustar duração (minutos)" kind="number" defaultValue={Number((duration / 60000).toFixed(2))}
        onChange={(event) => {
          const minutes = Number(event.target.value.replace(',', '.'))
          if (event.target.value !== '' && Number.isFinite(minutes) && minutes >= 0) {
            update((value) => ({ ...value, durationOverride: Math.round(minutes * 60000) }))
          }
        }} />
      <FinishWorkoutButton state={state} reviewScreen />
      <Button variant="secondary" onClick={() => { setReviewEditing(true); setManual(false) }}>Editar registros</Button>
      <Button variant="ghost" onClick={leaveReview}>Voltar à execução</Button>
    </div>
  )
}

