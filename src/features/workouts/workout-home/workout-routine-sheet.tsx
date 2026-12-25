import { Layers, Play } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import type { Routine } from '../../routines/routine-schema'

export function WorkoutRoutineSheet({ routines, ready, busy, className, onStart, onCreate }: {
  routines: Routine[]
  ready: boolean
  busy: boolean
  className: string
  onStart: (routine: Routine) => void
  onCreate: () => void
}) {
  return (
    <BottomSheet
      title="Escolher ficha"
      description="Toque na ficha para iniciar o treino."
      trigger={<Button className={className} disabled={!ready} loading={busy} icon={<Play aria-hidden="true" />}>Treinar agora</Button>}
    >
      {(_, finishThen) => routines.length ? (
        <ul className="grid gap-2">
          {routines.map((routine) => (
            <li key={routine.id}>
              <ListRow
                className="wrap-anywhere"
                title={routine.name}
                description={`${routine.exercises.length} ${routine.exercises.length === 1 ? 'exercício' : 'exercícios'}`}
                icon={<Layers aria-hidden="true" />}
                onClick={() => finishThen(() => onStart(routine))}
              />
            </li>
          ))}
        </ul>
      ) : (
        <InterfaceState
          compact
          variant="empty"
          title="Nenhuma ficha cadastrada"
          description="Crie uma ficha para começar seu treino ou faça um treino livre."
          action={{ label: 'Criar ficha', onClick: () => finishThen(onCreate) }}
        />
      )}
    </BottomSheet>
  )
}
