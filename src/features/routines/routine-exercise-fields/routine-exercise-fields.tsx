import { Input } from '../../../components/forge/fields/input'
import { Stepper } from '../../../components/forge/fields/stepper'
import { RoutineRestField } from '../routine-rest-field/routine-rest-field'
import type { ExerciseDraft } from '../routine-schema'

export function RoutineExerciseFields({ draft, errors, onChange }: {
  errors: Partial<Record<'reps' | 'weight' | 'rest', string>>
  draft: ExerciseDraft; onChange: (patch: Partial<ExerciseDraft>) => void
}) {
  return (
    <div className="grid min-w-0 grid-cols-2 items-start gap-x-3 gap-y-4">
      <Stepper compact label="Séries" min={1} value={draft.sets} onChange={(sets) => onChange({ sets })} />
      <Input
        className="h-14"
        label="Repetições"
        value={draft.reps}
        placeholder="Ex.: 8–12"
        error={errors.reps}
        onChange={(event) => onChange({ reps: event.target.value })}
      />
      <Input
        className="h-14"
        label="Carga (kg)"
        kind="number"
        value={draft.weight}
        placeholder="Opcional"
        error={errors.weight}
        onChange={(event) => onChange({ weight: event.target.value })}
      />
      <RoutineRestField
        className="h-14"
        value={draft.rest}
        error={errors.rest}
        onChange={(rest) => onChange({ rest })}
      />
    </div>
  )
}
