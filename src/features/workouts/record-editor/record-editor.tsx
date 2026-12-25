import { CalendarDays, ChevronLeft, ChevronRight, Layers, Plus, SlidersHorizontal } from 'lucide-react'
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
      <h1 className="text-2xl font-bold">{record ? 'Editar treino' : 'Registrar treino'}</h1>
      {exercise && (
        <Button variant="secondary" onClick={() => editor.setSelected(undefined)}>Voltar aos registros</Button>
      )}
      <section aria-label="Dados do treino" className="grid min-w-0 gap-3">
        <Input label="Nome do treino" placeholder="Ex.: Treino de peito" value={draft.name} required
          onChange={(event) => editor.patch({ name: event.target.value })} />
        <div className="relative min-w-0">
          <Input label="Data" type="date" value={editor.date} required
            className="block max-w-full pl-10 [&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-date-and-time-value]:text-left"
            onChange={(event) => editor.setDate(event.target.value)} />
          <CalendarDays aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3 size-5 text-text-secondary" />
        </div>
        <BottomSheet title="Mais detalhes" description="Campos opcionais" fitKeyboard
          trigger={
            <Button variant="secondary" className="min-w-0 justify-start px-3 py-3 text-left"
              icon={<SlidersHorizontal className="text-primary" aria-hidden="true" />}>
              <span className="min-w-0 flex-1">
                <span className="block">Mais detalhes</span>
                <span className="block text-xs font-normal text-text-secondary">Horário, duração e observações</span>
              </span>
              <ChevronRight className="text-text-secondary" aria-hidden="true" />
            </Button>
          }
          footer={(finish) => <Button className="w-full" onClick={finish}>Concluir</Button>}>
          <div className="grid min-w-0 gap-4">
            <Input label="Horário (opcional)" type="time" value={editor.clock}
              className="block max-w-full [&::-webkit-date-and-time-value]:min-w-0 [&::-webkit-date-and-time-value]:text-left"
              onChange={(event) => editor.setClock(event.target.value)} />
            <Input label="Duração em minutos (opcional)" kind="number" unit="min" value={editor.duration}
              placeholder="Ex.: 45" onChange={(event) => editor.setDuration(event.target.value)} />
            <Textarea label="Observações (opcional)" value={draft.notes ?? ''}
              placeholder="Como foi o treino?" onChange={(event) => editor.patch({ notes: event.target.value })} />
          </div>
        </BottomSheet>
      </section>
      {exercise && (
        <div className="grid gap-3">
          <WorkoutSetEditor key={exercise.id} exercise={exercise} onChange={editor.change} inline />
          <WorkoutExerciseActions exercise={exercise} onChange={editor.change} onRemove={() => editor.remove(exercise.id)}
            onReplace={(item) => editor.replace(exercise.id, item)} />
        </div>
      )}
      <div className="grid gap-2">
        <h2 className="text-lg font-bold">Exercícios</h2>
        {draft.exercises.map((item) => (
          <Button key={item.id} variant="secondary" className="justify-between text-left" onClick={() => editor.setSelected(exercise?.id === item.id ? undefined : item.id)}>
            {item.name}<span className="text-xs text-text-secondary">{item.sets.filter(({ done }) => done).length} séries</span>
          </Button>
        ))}
      </div>
      {!exercise && (
        <>
          {!record && !draft.exercises.length && routines.length > 0 && (
            <BottomSheet title="Usar uma ficha" trigger={<Button variant="secondary" icon={<Layers aria-hidden="true" />}>Usar uma ficha</Button>}>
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
          <WorkoutExercisePicker trigger={<Button variant="secondary" icon={<Plus aria-hidden="true" />}>Adicionar exercício</Button>} onPick={editor.add} />
          {!draft.exercises.length && (
            <p className="text-center text-sm text-text-secondary">Nenhum exercício adicionado. Monte seu treino para começar.</p>
          )}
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

