import { Circle, CircleCheck, Play, Plus, SkipForward } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { ReorderableList } from '../../../components/forge/exercise/reorderable-list'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { completed } from '../workout-model'
import { WorkoutExercisePicker } from '../workout-exercise-picker/workout-exercise-picker'
import type { useSessionScreen } from '../hooks/use-session-screen'

type Screen = ReturnType<typeof useSessionScreen>

export function SessionOverview({ state }: { state: Screen }) {
  const { session, count, completedSets, totalSets, exercises, progress, reorder, setReorder, open, move, manual, reviewEditing, setReviewEditing, setManual, add } = state
  if (!session) return null
  const reviewing = session.phase === 'review'
  const free = !session.routineId
  const canAdd = manual || reviewing || (free && !reorder)
  const suggested = exercises.find((item) => item.id === session.selected && !item.skipped && !completed(item))
    ?? exercises.find((exercise) => !exercise.skipped && !completed(exercise))
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-bold">{manual ? 'Registrar série manual' : session.name}</h1>
        <p className="mt-1 text-sm text-text-secondary">{count} de {exercises.length} exercícios concluídos</p>
        <div className="mt-2 flex items-center gap-3">
          <div role="progressbar" aria-label="Séries concluídas" aria-valuenow={progress}
            aria-valuetext={`${completedSets} de ${totalSets} séries concluídas`} className="h-2 flex-1 overflow-hidden rounded-full bg-border">
            <div className="h-full origin-left rounded-full bg-primary motion-safe:transition-transform"
              style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <span className="text-sm font-bold tabular-nums">{progress}%</span>
        </div>
        <p className="mt-1 text-sm text-text-secondary">{completedSets} de {totalSets} séries concluídas</p>
      </div>
      {reorder ? (
        <>
          <ReorderableList items={exercises} onMove={move}
            renderRow={(item, _index, handle) => <div className="flex items-center gap-2">{handle}{item.name}</div>} />
          <Button variant="secondary" onClick={() => setReorder(false)}>Concluir reordenação</Button>
        </>
      ) : free && !exercises.length ? (
        <InterfaceState variant="empty" title="Monte seu treino" description="Adicione os exercícios na ordem que quiser para registrar suas séries." />
      ) : (
        <ul className="grid gap-2">
          {exercises.map((item) => {
            const sets = item.sets.filter(({ done }) => done).length
            const active = item.id === session.selected
            const done = !item.skipped && completed(item)
            const Icon = done ? CircleCheck : item.skipped ? SkipForward : active || sets ? Play : Circle
            const status = done ? 'Concluído' : item.skipped ? 'Pulado' : sets ? 'Parcial' : active ? 'Em andamento' : 'Pendente'
            return (
              <li key={item.id}>
                <ListRow title={item.name} description={`${status} · ${sets} de ${item.sets.length} séries`}
                  icon={<Icon aria-hidden="true" />} iconAccent={done || active}
                  className={active && !done ? 'border-primary bg-primary-muted' : undefined} onClick={() => open(item)} />
              </li>
            )
          })}
        </ul>
      )}
      {!reviewing && !manual && suggested && (
        <Button icon={<Play aria-hidden="true" />} onClick={() => open(suggested)}>
          {session.selected ? 'Continuar treino' : 'Iniciar primeiro exercício'}
        </Button>
      )}
      {canAdd && (
        <WorkoutExercisePicker
          trigger={<Button variant={free && !exercises.length ? 'primary' : 'secondary'} icon={<Plus aria-hidden="true" />}>Adicionar exercício</Button>}
          onPick={add}
        />
      )}
      {reviewEditing && (
        <Button onClick={() => { setReviewEditing(false); setManual(false) }}>Voltar ao resumo</Button>
      )}
    </div>
  )
}

