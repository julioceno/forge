import { Play } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import type { Routine } from '../../routines/routine-schema'
import { useWorkoutLaunch } from './use-workout-launch'

export function StartWorkoutButton({ routine, className, compact }: {
  routine: Routine
  className?: string
  compact?: boolean
}) {
  const { session, launch, finishCurrent, replace, ready, busy } = useWorkoutLaunch(routine)
  const control = {
    icon: <Play aria-hidden="true" />,
    disabled: !ready,
    loading: busy,
    onClick: session ? undefined : () => void launch(),
  }
  const trigger = compact ? (
    <IconButton
      {...control}
      variant="ghost"
      className="size-11 min-h-11 rounded-full"
      aria-label={`Iniciar treino ${routine.name}`}
    />
  ) : (
    <Button {...control} className={className}>Iniciar treino</Button>
  )

  if (!session) return trigger
  return (
    <BottomSheet title="Treino em andamento" description={session.name} trigger={trigger}>
      {(finish, finishThen) => (
        <div className="grid gap-2">
          <Button onClick={() => finishThen(() => { void launch() })}>Voltar ao treino atual</Button>
          <Button variant="secondary" onClick={() => finishThen(finishCurrent)}>Finalizar treino atual</Button>
          <ConfirmationDialog
            trigger={<Button variant="destructive">Descartar e iniciar outro</Button>}
            title="Descartar treino atual?"
            description="Os registros desta sessão serão removidos."
            confirmLabel="Descartar"
            destructive
            onConfirm={async () => { await replace(); finish() }}
          />
        </div>
      )}
    </BottomSheet>
  )
}
