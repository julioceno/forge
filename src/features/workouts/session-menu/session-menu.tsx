import { Ellipsis } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { freezeSession } from '../workout-model'
import { ExercisePickerContent } from '../exercise-picker-content/exercise-picker-content'
import type { useSessionScreen } from '../hooks/use-session-screen'

type Screen = ReturnType<typeof useSessionScreen>

export function SessionMenu({ state }: { state: Screen }) {
  const { session, setManual, setReorder, overview, exit, update, finalize, add, adding, setAdding } = state
  if (!session) return null
  return (
    <BottomSheet title={adding ? "Adicionar exercício" : "Ações do treino"} trigger={
      <IconButton variant="ghost" aria-label="Ações do treino" onClick={() => setAdding(false)} icon={<Ellipsis aria-hidden="true" />} />
    }>
      {(finish, finishThen) => adding ? (
        <ExercisePickerContent onPick={(item) => finishThen(() => add(item))} />
      ) : (
        <div className="grid gap-2">
          <Button variant="secondary" onClick={() => setAdding(true)}>Adicionar exercício</Button>
          <Button variant="secondary" onClick={() => finishThen(() => { setManual(true); overview() })}>Registrar série manual</Button>
          <Button variant="secondary" onClick={() => finishThen(() => { setReorder(true); overview() })}>Reordenar exercícios</Button>
          {session.phase === 'active' && (
            <Button variant="secondary" onClick={() => { update((value) => freezeSession(value, 'paused')); finish() }}>Pausar treino</Button>
          )}
          <Button variant="secondary" onClick={() => finishThen(() => exit(false))}>Sair mantendo o treino</Button>
          <Button variant="secondary" onClick={() => finishThen(() => exit(true))}>Pausar e sair</Button>
          <ConfirmationDialog title="Descartar sessão?" description="Os registros desta sessão serão removidos."
            destructive confirmLabel="Descartar" trigger={<Button variant="destructive">Descartar sessão</Button>}
            onConfirm={async () => {
              if (!await finalize(false)) throw new Error('Não foi possível descartar a sessão.')
            }} />
        </div>
      )}
    </BottomSheet>
  )
}

