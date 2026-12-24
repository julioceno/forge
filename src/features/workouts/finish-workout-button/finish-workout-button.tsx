import { Flag } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { completed } from '../workout-model'
import type { useSessionScreen } from '../hooks/use-session-screen'

type Screen = ReturnType<typeof useSessionScreen>

export function FinishWorkoutButton({ state, reviewScreen = false }: { state: Screen; reviewScreen?: boolean }) {
  const { session, busy, finalize, review } = state
  if (!session) return null

  const hasRecords = session.exercises.some((exercise) => exercise.sets.some(({ done }) => done))
  const hasPending = !session.exercises.length || session.exercises.some((exercise) => !completed(exercise))
  const needsConfirmation = !hasRecords || hasPending
  const trigger = (
    <Button
      variant={reviewScreen || !needsConfirmation ? 'primary' : 'secondary'}
      className={reviewScreen ? undefined : 'w-full'}
      icon={<Flag aria-hidden="true" />}
      loading={busy}
      onClick={needsConfirmation ? undefined : reviewScreen ? () => void finalize(true) : review}
    >
      {reviewScreen && hasRecords ? 'Salvar treino' : 'Finalizar treino'}
    </Button>
  )

  if (!needsConfirmation) return trigger
  return (
    <ConfirmationDialog
      title={hasRecords ? 'Finalizar treino com séries pendentes?' : 'Encerrar treino sem séries registradas?'}
      description={hasRecords
        ? 'As séries concluídas serão salvas no histórico e a sessão será encerrada.'
        : 'A sessão será encerrada sem criar um registro no histórico.'}
      confirmLabel={hasRecords ? 'Finalizar mesmo assim' : 'Encerrar treino'}
      destructive={!hasRecords}
      trigger={trigger}
      onConfirm={async () => {
        if (!await finalize(hasRecords)) throw new Error('Não foi possível encerrar o treino.')
      }}
    />
  )
}

