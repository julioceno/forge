import type { ReactElement } from 'react'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { type RegisteredExercise } from '../../exercises/exercise-schema'
import { ExercisePickerContent } from '../exercise-picker-content/exercise-picker-content'

export function WorkoutExercisePicker({ trigger, onPick, title = 'Adicionar exercício' }: {
  trigger: ReactElement
  onPick: (exercise: RegisteredExercise) => void
  title?: string
}) {
  return (
    <BottomSheet title={title} trigger={trigger}>
      {(_finish, finishThen) => <ExercisePickerContent onPick={(exercise) => finishThen(() => onPick(exercise))} />}
    </BottomSheet>
  )
}
