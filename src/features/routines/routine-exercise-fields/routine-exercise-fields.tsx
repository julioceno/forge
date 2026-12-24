import { Input } from '../../../components/forge/fields/input'
import { Stepper } from '../../../components/forge/fields/stepper'
import { RoutineRestField } from '../routine-rest-field/routine-rest-field'
import { parseExerciseDraft, type ExerciseDraft } from '../routine-schema'

export function RoutineExerciseFields({ draft, onChange }: {
  draft: ExerciseDraft; onChange: (patch: Partial<ExerciseDraft>) => void
}) {
  const parsed = parseExerciseDraft(draft)
  const invalidReps = parsed.repsMin < 1 || (parsed.repsMax !== undefined && parsed.repsMax < parsed.repsMin)
  return (
    <div className="mt-3 grid grid-cols-2 items-start gap-3 sm:grid-cols-4">
      <Stepper label="Séries" min={1} value={draft.sets} onChange={(sets) => onChange({ sets })} />
      <Input
        label="Repetições"
        value={draft.reps}
        placeholder="Ex.: 8–12"
        error={invalidReps ? 'Use um número ou intervalo válido.' : undefined}
        onChange={(event) => onChange({ reps: event.target.value })}
      />
      <Input
        label="Carga (kg)"
        kind="number"
        value={draft.weight}
        placeholder="Opcional"
        error={parsed.weightKg === -1 ? 'Informe uma carga válida.' : undefined}
        onChange={(event) => onChange({ weight: event.target.value })}
      />
      <RoutineRestField
        value={draft.rest}
        error={parsed.restSeconds === -1 ? 'Informe segundos inteiros.' : undefined}
        onChange={(rest) => onChange({ rest })}
      />
    </div>
  )
}
