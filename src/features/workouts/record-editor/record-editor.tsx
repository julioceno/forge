import { CalendarDays } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { ReorderableList } from '../../../components/forge/exercise/reorderable-list'
import { Input } from '../../../components/forge/fields/input'
import { Textarea } from '../../../components/forge/fields/textarea'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { WorkoutExerciseActions } from '../workout-exercise-actions/workout-exercise-actions'
import { WorkoutExercisePicker } from '../workout-exercise-picker/workout-exercise-picker'
import { WorkoutLinkRow } from '../workout-link-row/workout-link-row'
import type { WorkoutRecord } from '../workout-model'
import { WorkoutSetEditor } from '../workout-set-editor/workout-set-editor'
import { useWorkoutRecordEditor } from './use-workout-record-editor'

export function RecordEditor({ record }: { record?: WorkoutRecord }) {
  const editor = useWorkoutRecordEditor(record)
  const { exercise, draft, routines, error, busy } = editor
  return (
    <div className="grid gap-4 pb-5">
      <h1 className="text-2xl font-bold">{record ? 'Editar treino' : 'Registrar treino manualmente'}</h1>
      {exercise ? (
        <>
          <h2 className="text-lg font-bold">{exercise.name}</h2>
          <WorkoutSetEditor key={exercise.id} exercise={exercise} onChange={editor.change} />
          <WorkoutExerciseActions exercise={exercise} onChange={editor.change} onRemove={() => editor.remove(exercise.id)}
            onReplace={(item) => editor.replace(exercise.id, item)} />
          <Button variant="secondary" onClick={() => editor.setSelected(undefined)}>Voltar aos registros</Button>
        </>
      ) : (
        <>
          {!record && !draft.exercises.length && routines.length > 0 && (
            <BottomSheet title="Usar uma ficha" trigger={<Button variant="secondary">Usar uma ficha</Button>}>
              {(finish) => (
                <div className="grid gap-2">
                  {routines.map((routine) => (
                    <Button key={routine.id} variant="secondary" onClick={() => { void editor.useRoutine(routine.id); finish() }}>
                      {routine.name}
                    </Button>
                  ))}
                </div>
              )}
            </BottomSheet>
          )}
          <Input label="Nome do treino" value={draft.name} required onChange={(event) => editor.patch({ name: event.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Data" type="date" value={editor.date} required onChange={(event) => editor.setDate(event.target.value)} />
            <Input label="Horário (opcional)" type="time" value={editor.clock} onChange={(event) => editor.setClock(event.target.value)} />
          </div>
          <Input label="Duração em minutos (opcional)" kind="number" value={editor.duration} onChange={(event) => editor.setDuration(event.target.value)} />
          <Textarea label="Observações (opcional)" value={draft.notes ?? ''} onChange={(event) => editor.patch({ notes: event.target.value })} />
          <ReorderableList items={draft.exercises} onMove={editor.move} renderRow={(item, _index, handle) => (
            <div className="flex items-center gap-2">
              {handle}
              <Button variant="ghost" className="flex-1 justify-between" onClick={() => editor.setSelected(item.id)}>
                {item.name}<span className="text-xs">{item.sets.filter(({ done }) => done).length} séries</span>
              </Button>
            </div>
          )} />
          <WorkoutExercisePicker trigger={<Button variant="secondary">Adicionar exercício</Button>} onPick={editor.add} />
          {error && <p role="alert" className="text-error">{error}</p>}
          <Button disabled={!editor.canSave} loading={busy} onClick={() => void editor.submit()}>Salvar treino</Button>
          <WorkoutLinkRow to={record ? `/app/historico/${record.id}` : '/app/historico'}
            title="Cancelar edição" icon={<CalendarDays aria-hidden="true" />} />
        </>
      )}
    </div>
  )
}

