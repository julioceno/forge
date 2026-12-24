import { ChevronDown, ChevronLeft } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { Input } from '../../../components/forge/fields/input'
import { Textarea } from '../../../components/forge/fields/textarea'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { WorkoutExerciseActions } from '../workout-exercise-actions/workout-exercise-actions'
import { WorkoutExercisePicker } from '../workout-exercise-picker/workout-exercise-picker'
import { DiscardDialog } from '../../../components/forge/overlays/discard-dialog'
import type { WorkoutRecord } from '../workout-model'
import { WorkoutSetEditor } from '../workout-set-editor/workout-set-editor'
import { useWorkoutRecordEditor } from './use-workout-record-editor'

export function RecordEditor({ record }: { record?: WorkoutRecord }) {
  const editor = useWorkoutRecordEditor(record)
  const { exercise, draft, routines, error, busy } = editor
  return (
    <div className="grid gap-4 pb-24">
      <Button variant="ghost" className="justify-start px-0" icon={<ChevronLeft aria-hidden="true" />} onClick={editor.close}>
        Voltar
      </Button>
      <h1 className="text-2xl font-bold">{record ? 'Editar treino' : 'Registrar treino manualmente'}</h1>
      {exercise ? (
        <Button variant="secondary" onClick={() => editor.setSelected(undefined)}>Voltar aos registros</Button>
      ) : null}
      <details open={!record} className="rounded-panel border border-border bg-surface p-3">
        <summary className="tap-control flex min-h-11 cursor-pointer items-center justify-between font-semibold">
          Dados do treino <ChevronDown className="size-4 text-text-secondary" aria-hidden="true" />
        </summary>
        <div className="grid gap-3 pt-3">
          <Input label="Nome do treino" value={draft.name} required onChange={(event) => editor.patch({ name: event.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <Input label="Data" type="date" value={editor.date} required onChange={(event) => editor.setDate(event.target.value)} />
            <Input label="Horário (opcional)" type="time" value={editor.clock} onChange={(event) => editor.setClock(event.target.value)} />
          </div>
          <Input label="Duração em minutos (opcional)" kind="number" value={editor.duration} onChange={(event) => editor.setDuration(event.target.value)} />
          <Textarea label="Observações (opcional)" value={draft.notes ?? ''} onChange={(event) => editor.patch({ notes: event.target.value })} />
        </div>
      </details>
      {exercise && (
        <div className="grid gap-3">
          <WorkoutSetEditor key={exercise.id} exercise={exercise} onChange={editor.change} inline />
          <WorkoutExerciseActions exercise={exercise} onChange={editor.change} onRemove={() => editor.remove(exercise.id)}
            onReplace={(item) => editor.replace(exercise.id, item)} />
        </div>
      )}
      <div className="grid gap-2">
        <p className="text-sm font-semibold text-text-secondary">Exercícios</p>
        {draft.exercises.map((item) => (
          <Button key={item.id} variant="secondary" className="justify-between text-left" onClick={() => editor.setSelected(exercise?.id === item.id ? undefined : item.id)}>
            {item.name}<span className="text-xs text-text-secondary">{item.sets.filter(({ done }) => done).length} séries</span>
          </Button>
        ))}
      </div>
      {!exercise && (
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
          <WorkoutExercisePicker trigger={<Button variant="secondary">Adicionar exercício</Button>} onPick={editor.add} />
        </>
      )}
      {error && <p role="alert" className="text-error">{error}</p>}
      <div data-forge-fixed-footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-xl">
          <Button className="w-full" disabled={!editor.canSave} loading={busy} onClick={() => void editor.submit()}>Salvar treino</Button>
        </div>
      </div>
      <DiscardDialog description="As alterações deste treino ainda não foram salvas."
        open={editor.discardOpen} saving={busy} onKeep={editor.keepEditing} onDiscard={editor.discardChanges} />
    </div>
  )
}

