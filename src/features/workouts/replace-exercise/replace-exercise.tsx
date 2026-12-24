import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import { WorkoutExercisePicker } from '../workout-exercise-picker/workout-exercise-picker'
import { useReplaceExercise } from './use-replace-exercise'

export function ReplaceExercise({ hasRecords, onReplace }: {
  hasRecords: boolean
  onReplace: (item: RegisteredExercise) => void
}) {
  const { candidate, setCandidate } = useReplaceExercise()
  return (
    <>
      <WorkoutExercisePicker title="Substituir exercício" trigger={<Button variant="secondary">Substituir exercício</Button>}
        onPick={(item) => hasRecords ? setCandidate(item) : onReplace(item)} />
      {candidate && (
        <ConfirmationDialog
          title="Substituir exercício registrado?"
          description={`Os registros atuais serão removidos e o exercício será substituído por ${candidate.name}.`}
          destructive confirmLabel="Substituir"
          trigger={<Button variant="destructive">Revisar substituição por {candidate.name}</Button>}
          onConfirm={() => { onReplace(candidate); setCandidate(undefined) }}
        />
      )}
    </>
  )
}

