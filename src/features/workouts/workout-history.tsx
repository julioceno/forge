import { CalendarDays, ClipboardPenLine, House, Pencil } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { ReorderableList } from '../../components/forge/exercise/reorderable-list'
import { FeedbackBanner } from '../../components/forge/feedback/feedback-banner'
import { Input } from '../../components/forge/fields/input'
import { Textarea } from '../../components/forge/fields/textarea'
import { LoadingRows } from '../../components/forge/interface/loading-rows'
import { BottomSheet } from '../../components/forge/overlays/bottom-sheet'
import { useWorkoutRecordEditor } from './use-workout-record-editor'
import { WorkoutHistoryList } from './workout-history-list'
import type { WorkoutRecord } from './workout-model'
import { WorkoutExerciseActions } from './workout-exercise-actions'
import { WorkoutExercisePicker } from './workout-exercise-picker'
import { useWorkout } from './workout-provider'
import { WorkoutSetEditor } from './workout-set-editor'
import { WorkoutLinkRow } from './workout-link-row'
import { WorkoutSummary } from './workout-summary'

export function WorkoutHistory() {
  const { history, ready } = useWorkout()
  return (
    <div className="grid gap-4 pb-4">
      <h1 className="text-2xl font-bold">Histórico de treinos</h1>
      <WorkoutLinkRow to="/app/historico/novo" title="Registrar treino manualmente" icon={<ClipboardPenLine aria-hidden="true" />} accent />
      {!ready ? <LoadingRows label="Carregando histórico" /> : (
        history.length === 0 ? <p className="text-text-secondary">Nenhum treino registrado.</p> : (
          <WorkoutHistoryList history={history} />
        )
      )}
    </div>
  )
}

export function WorkoutHistoryDetails() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { ready, history } = useWorkout()
  const record = history.find((item) => item.id === id)
  if (!ready) return <LoadingRows label="Carregando treino" />
  if (!record) return <p>Treino indisponível.</p>
  return (
    <div className="grid gap-4">
      {params.has('salvo') && <FeedbackBanner variant="success" title="Treino salvo com sucesso" />}
      <WorkoutSummary {...record} />
      {record.notes && <p className="text-sm text-text-secondary">{record.notes}</p>}
      <nav aria-label="Ações do treino salvo" className="grid gap-2">
        <WorkoutLinkRow to="editar" title="Editar registros" icon={<Pencil aria-hidden="true" />} accent />
        <WorkoutLinkRow to="/app/historico" title="Voltar ao histórico" icon={<CalendarDays aria-hidden="true" />} />
        <WorkoutLinkRow to="/app" title="Voltar ao início" icon={<House aria-hidden="true" />} />
      </nav>
    </div>
  )
}

function RecordEditor({ record }: { record?: WorkoutRecord }) {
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

export function WorkoutRecordEditor() {
  const { id } = useParams()
  const { history, ready } = useWorkout()
  const record = history.find((item) => item.id === id)
  if (!ready) return <LoadingRows label="Carregando registro" />
  if (id && !record) return <p>Treino indisponível.</p>
  return <RecordEditor key={id ?? 'manual'} record={record} />
}
