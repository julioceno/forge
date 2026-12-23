import { ExerciseRow, type Exercise } from './exercise-row'
import { ReorderableList } from './reorderable-list'

export function ReorderableExercises({ exercises, onMove, onOpen }: {
  exercises: readonly Exercise[]
  onMove: (from: number, to: number) => void
  onOpen: (exercise: Exercise) => void
}) {
  return <ReorderableList items={exercises} onMove={onMove}
    renderRow={(exercise, _index, handle) => (
      <div className="flex min-w-0 items-center">
        {handle}
        <div className="min-w-0 flex-1"><ExerciseRow exercise={exercise} onOpen={onOpen} inset /></div>
      </div>
    )} />
}
