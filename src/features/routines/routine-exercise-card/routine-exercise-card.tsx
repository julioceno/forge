import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import { RoutineExerciseFields } from '../routine-exercise-fields/routine-exercise-fields'
import type { ExerciseDraft } from '../routine-schema'
import { RoutineExerciseMenu } from './routine-exercise-menu'
import { useRoutineExerciseCard } from './use-routine-exercise-card'

export function RoutineExerciseCard({ exercise, value, handle, onChange, onRemove }: {
  exercise: RegisteredExercise
  value: ExerciseDraft
  handle: ReactNode
  onChange: (id: string, patch: Partial<ExerciseDraft>) => void
  onRemove: (id: string) => void
}) {
  const { draft, indicators, indicatorsId, errors, canApply, resetDraft, updateDraft, apply, requestRemove, restoreMenuFocus, remove } = useRoutineExerciseCard(value, onChange, onRemove)

  return (
    <div className="relative">
      <BottomSheet title="Editar exercício" fitKeyboard onCloseAutoFocus={resetDraft}
        trigger={
          <button type="button" aria-label={`Editar exercício ${exercise.name}`} aria-describedby={indicatorsId} onClick={resetDraft}
            className="tap-control forge-press grid w-full min-w-0 gap-4 rounded-panel p-3 text-left focus-visible:outline-2 focus-visible:outline-primary">
            <span className="mx-10 flex min-w-0 items-center gap-2">
              <IconTile className="size-11 shrink-0"><EquipmentIcon equipment={exercise.equipment} /></IconTile>
              <span className="min-w-0">
                <span className="block wrap-anywhere text-sm font-bold">{exercise.name}</span>
                <span className="block wrap-anywhere text-xs text-text-secondary">{exercise.muscle} · {exercise.equipment}</span>
              </span>
            </span>
            <span className="flex min-w-0 items-end gap-1">
              <span id={indicatorsId} data-cy="routine-exercise-indicators" className="grid min-w-0 flex-1 grid-cols-4 gap-2">
                {indicators.map(({ label, value }) => (
                  <span key={label} className="min-w-0 space-y-1">
                    <span className="block text-[11px] text-text-secondary min-[390px]:text-xs">{label}</span>
                    <span className="flex min-h-10 items-center justify-center rounded-control border border-control-border bg-surface-elevated px-1 text-center text-xs font-bold tabular-nums wrap-anywhere min-[390px]:text-sm">{value}</span>
                  </span>
                ))}
              </span>
              <ChevronRight aria-hidden="true" className="mb-2.5 size-4 shrink-0 text-text-secondary" />
            </span>
          </button>
        }
        footer={(finish) => <Button className="w-full" disabled={!canApply} onClick={() => apply(finish)}>Aplicar alterações</Button>}>
        <div className="mb-5 flex min-w-0 items-center gap-3">
          <IconTile className="shrink-0"><EquipmentIcon equipment={exercise.equipment} /></IconTile>
          <p className="min-w-0 wrap-anywhere font-bold">{exercise.name}</p>
        </div>
        <RoutineExerciseFields errors={errors} draft={draft} onChange={updateDraft} />
      </BottomSheet>
      <div className="absolute top-3 left-0">{handle}</div>
      <ConfirmationDialog title="Remover exercício da ficha?" destructive confirmLabel="Remover"
        description={`“${exercise.name}” será removido desta ficha. O exercício continuará na biblioteca e os treinos anteriores serão preservados.`}
        onConfirm={remove} onCloseAutoFocus={restoreMenuFocus}
        trigger={(showConfirmation) => (
          <div className="absolute top-3 right-1">
            <RoutineExerciseMenu name={exercise.name} onRemove={(trigger) => requestRemove(trigger, showConfirmation)} />
          </div>
        )} />
    </div>
  )
}
