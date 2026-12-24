import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import { RoutineRestField } from '../../routines/routine-rest-field/routine-rest-field'
import { ReplaceExercise } from '../replace-exercise/replace-exercise'
import type { WorkoutExercise } from '../workout-model'

export function WorkoutExerciseActions({ exercise, onChange, onRemove, onReplace, canSkip }: {
  exercise: WorkoutExercise
  onChange: (item: WorkoutExercise) => void
  onRemove: () => void
  onReplace: (item: RegisteredExercise) => void
  canSkip?: boolean
}) {
  const hasRecords = exercise.sets.some(({ done }) => done)
  return (
    <BottomSheet title="Ajustar exercício" trigger={<Button variant="ghost">Ajustar exercício</Button>}>
      {(finish) => (
        <div className="grid gap-3">
          <RoutineRestField value={String(exercise.restSeconds ?? '')} onChange={(value) => {
            if (value === '' || /^\d+$/.test(value)) onChange({ ...exercise, restSeconds: value === '' ? undefined : Number(value) })
          }} />
          {canSkip && <Button variant="secondary" onClick={() => { onChange({ ...exercise, skipped: !exercise.skipped }); finish() }}>
            {exercise.skipped ? 'Reabrir exercício' : 'Pular exercício'}
          </Button>}
          <ReplaceExercise hasRecords={hasRecords} onReplace={(item) => { finish(); onReplace(item) }} />
          {hasRecords ? (
            <ConfirmationDialog title="Remover exercício registrado?" description="As séries registradas neste exercício serão removidas."
              destructive confirmLabel="Remover" onConfirm={() => { onRemove(); finish() }}
              trigger={<Button variant="destructive">Remover exercício</Button>} />
          ) : <Button variant="destructive" onClick={() => { onRemove(); finish() }}>Remover exercício</Button>}
        </div>
      )}
    </BottomSheet>
  )
}
