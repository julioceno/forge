import { ChevronLeft, ChevronRight, Circle, CircleCheck, Ellipsis, Flag, Pause, Play, SkipForward } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { IconButton } from '../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../components/forge/exercise/equipment-icon'
import { ReorderableList } from '../../components/forge/exercise/reorderable-list'
import { ConfirmationDialog } from '../../components/forge/feedback/confirmation-dialog'
import { Input } from '../../components/forge/fields/input'
import { LoadingRows } from '../../components/forge/interface/loading-rows'
import { BottomSheet } from '../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../components/forge/surfaces/list-row'
import { IconTile } from '../../components/forge/surfaces/icon-tile'
import { useSessionScreen } from './use-session-screen'
import { completed, freezeSession, elapsedTime } from './workout-model'
import { WorkoutExerciseActions } from './workout-exercise-actions'
import { ExercisePickerContent, WorkoutExercisePicker } from './workout-exercise-picker'
import { WorkoutSetEditor } from './workout-set-editor'
import { WorkoutSummary } from './workout-summary'

type Screen = ReturnType<typeof useSessionScreen>

function SessionMenu({ state }: { state: Screen }) {
  const { session, setManual, setReorder, overview, exit, update, finalize, add, adding, setAdding } = state
  if (!session) return null
  return (
    <BottomSheet title={adding ? "Adicionar exercício" : "Ações do treino"} trigger={
      <IconButton variant="ghost" aria-label="Ações do treino" onClick={() => setAdding(false)} icon={<Ellipsis aria-hidden="true" />} />
    }>
      {(finish, finishThen) => adding ? (
        <ExercisePickerContent onPick={(item) => finishThen(() => add(item))} />
      ) : (
        <div className="grid gap-2">
          <Button variant="secondary" onClick={() => setAdding(true)}>Adicionar exercício</Button>
          <Button variant="secondary" onClick={() => finishThen(() => { setManual(true); overview() })}>Registrar série manual</Button>
          <Button variant="secondary" onClick={() => finishThen(() => { setReorder(true); overview() })}>Reordenar exercícios</Button>
          {session.phase === 'active' && (
            <Button variant="secondary" onClick={() => { update((value) => freezeSession(value, 'paused')); finish() }}>Pausar treino</Button>
          )}
          <Button variant="secondary" onClick={() => finishThen(() => exit(false))}>Sair mantendo o treino</Button>
          <Button variant="secondary" onClick={() => finishThen(() => exit(true))}>Pausar e sair</Button>
          <ConfirmationDialog title="Descartar sessão?" description="Os registros desta sessão serão removidos."
            destructive confirmLabel="Descartar" trigger={<Button variant="destructive">Descartar sessão</Button>}
            onConfirm={async () => {
              if (!await finalize(false)) throw new Error('Não foi possível descartar a sessão.')
            }} />
        </div>
      )}
    </BottomSheet>
  )
}

function SessionOverview({ state }: { state: Screen }) {
  const { session, count, exercises, progress, reorder, setReorder, open, move, manual, reviewEditing, setReviewEditing, setManual, add } = state
  if (!session) return null
  const reviewing = session.phase === 'review'
  const suggested = exercises.find((item) => item.id === session.selected && !completed(item))
    ?? exercises.find((exercise) => !exercise.skipped && !completed(exercise))
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-bold">{manual ? 'Registrar série manual' : session.name}</h1>
        <p className="mt-1 text-sm text-text-secondary">{count} de {exercises.length} exercícios concluídos</p>
        <div className="mt-2 flex items-center gap-3">
          <div role="progressbar" aria-label="Exercícios concluídos" aria-valuenow={progress} className="h-2 flex-1 overflow-hidden rounded-full bg-border">
            <div className="h-full origin-left rounded-full bg-primary motion-safe:transition-transform"
              style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <span className="text-sm font-bold tabular-nums">{progress}%</span>
        </div>
      </div>
      {reorder ? (
        <>
          <ReorderableList items={exercises} onMove={move}
            renderRow={(item, _index, handle) => <div className="flex items-center gap-2">{handle}{item.name}</div>} />
          <Button variant="secondary" onClick={() => setReorder(false)}>Concluir reordenação</Button>
        </>
      ) : (
        <ul className="grid gap-2">
          {exercises.map((item) => {
            const sets = item.sets.filter(({ done }) => done).length
            const active = item.id === session.selected
            const done = completed(item)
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
      {(manual || reviewing) && <WorkoutExercisePicker trigger={<Button variant="secondary">Adicionar exercício</Button>} onPick={add} />}
      {reviewEditing && (
        <Button onClick={() => { setReviewEditing(false); setManual(false) }}>Voltar ao resumo</Button>
      )}
    </div>
  )
}

function SessionExercise({ state }: { state: Screen }) {
  const { exercise, next, previous, open, overview, remove, replace, change } = state
  if (!exercise) return null
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <IconTile><EquipmentIcon equipment={exercise.equipment} /></IconTile>
        <div>
          <h1 className="text-2xl font-bold">{exercise.name}</h1>
          <p className="text-sm text-text-secondary">{exercise.muscle} · {exercise.equipment}</p>
        </div>
      </div>
      {completed(exercise) && (
        <p role="status" className="flex items-center gap-2 rounded-control bg-primary-muted p-3 text-primary motion-safe:animate-in motion-safe:fade-in">
          <CircleCheck size={20} aria-hidden="true" /> Exercício concluído
        </p>
      )}
      <WorkoutSetEditor key={exercise.id} exercise={exercise} onChange={change} />
      <WorkoutExerciseActions exercise={exercise} onChange={change} canSkip onRemove={() => remove(exercise.id)}
        onReplace={(item) => replace(exercise.id, item)} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={!previous} onClick={() => previous && open(previous)}>Anterior</Button>
        <Button variant="secondary" disabled={!next} icon={<ChevronRight aria-hidden="true" />}
          onClick={() => next && open(next)}>Próximo exercício</Button>
      </div>
      <Button variant="ghost" onClick={overview}>Visão geral</Button>
    </div>
  )
}

function FinishWorkoutButton({ state, reviewScreen = false }: { state: Screen; reviewScreen?: boolean }) {
  const { session, busy, finalize, review } = state
  if (!session) return null

  const hasRecords = session.exercises.some((exercise) => exercise.sets.some(({ done }) => done))
  const hasPending = !session.exercises.length || session.exercises.some((exercise) => !completed(exercise))
  const needsConfirmation = !hasRecords || hasPending
  const trigger = (
    <Button
      variant={reviewScreen || !needsConfirmation ? 'primary' : 'secondary'}
      className={reviewScreen ? undefined : 'w-full'}
      icon={<Flag aria-hidden="true" />}
      loading={busy}
      onClick={needsConfirmation ? undefined : reviewScreen ? () => void finalize(true) : review}
    >
      {reviewScreen && hasRecords ? 'Salvar treino' : 'Finalizar treino'}
    </Button>
  )

  if (!needsConfirmation) return trigger
  return (
    <ConfirmationDialog
      title={hasRecords ? 'Finalizar treino com séries pendentes?' : 'Encerrar treino sem séries registradas?'}
      description={hasRecords
        ? 'As séries concluídas serão salvas no histórico e a sessão será encerrada.'
        : 'A sessão será encerrada sem criar um registro no histórico.'}
      confirmLabel={hasRecords ? 'Finalizar mesmo assim' : 'Encerrar treino'}
      destructive={!hasRecords}
      trigger={trigger}
      onConfirm={async () => {
        if (!await finalize(hasRecords)) throw new Error('Não foi possível encerrar o treino.')
      }}
    />
  )
}

function SessionReview({ state }: { state: Screen }) {
  const { session, update, leaveReview, setReviewEditing, setManual } = state
  if (!session) return null
  const duration = session.durationOverride ?? elapsedTime(session)
  return (
    <div className="grid gap-4">
      <WorkoutSummary name={session.name} performedAt={session.performedAt} exercises={session.exercises} duration={duration} />
      {session.exercises.some((item) => !completed(item)) && (
        <p className="text-sm text-text-secondary">Há séries pendentes. O histórico incluirá as séries concluídas.</p>
      )}
      <Input label="Ajustar duração (minutos)" kind="number" defaultValue={Number((duration / 60000).toFixed(2))}
        onChange={(event) => {
          const minutes = Number(event.target.value.replace(',', '.'))
          if (event.target.value !== '' && Number.isFinite(minutes) && minutes >= 0) {
            update((value) => ({ ...value, durationOverride: Math.round(minutes * 60000) }))
          }
        }} />
      <FinishWorkoutButton state={state} reviewScreen />
      <Button variant="secondary" onClick={() => { setReviewEditing(true); setManual(false) }}>Editar registros</Button>
      <Button variant="ghost" onClick={leaveReview}>Voltar à execução</Button>
    </div>
  )
}

export function SessionScreen() {
  const state = useSessionScreen()
  const reduceMotion = useReducedMotion()
  const { ready, session, exercise, reviewEditing, overview, resume, exit } = state
  if (!ready) return <LoadingRows label="Recuperando treino" />
  if (!session) return <Link className="text-primary" to="/app/fichas">Escolher ficha para treinar</Link>
  const showFooter = session.phase !== 'review'
  const view = session.phase === 'paused' ? 'pause' : session.phase === 'review' && !reviewEditing ? 'review' : exercise?.id ?? 'overview'
  return (
    <div className={showFooter ? 'grid gap-3 pb-20' : 'grid gap-3 pb-5'}>
      <div className="flex items-center justify-between gap-2">
        {exercise && view !== 'pause' ? (
          <IconButton variant="ghost" aria-label="Visão geral" icon={<ChevronLeft aria-hidden="true" />} onClick={overview} />
        ) : (
          <BottomSheet title="Sair do treino" trigger={
            <IconButton variant="ghost" aria-label="Sair do treino" icon={<ChevronLeft aria-hidden="true" />} />
          }>
            {(finish, finishThen) => (
              <div className="grid gap-2">
                <Button onClick={finish}>Continuar no treino</Button>
                <Button variant="secondary" onClick={() => finishThen(() => exit(false))}>Sair mantendo o treino</Button>
                <Button variant="secondary" onClick={() => finishThen(() => exit(true))}>Pausar e sair</Button>
              </div>
            )}
          </BottomSheet>
        )}
        {view !== 'review' && <SessionMenu state={state} />}
      </div>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div key={view}
          initial={reduceMotion ? false : { opacity: 0, x: view === 'overview' ? -12 : 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}>
          {view === 'pause' ? (
            <div className="grid gap-4 py-8 text-center">
              <Pause className="mx-auto size-12 text-primary" aria-hidden="true" />
              <h1 className="text-2xl font-bold">Treino pausado</h1>
              <Button icon={<Play aria-hidden="true" />} onClick={resume}>Retomar treino</Button>
            </div>
          ) : view === 'review' ? <SessionReview state={state} />
            : view === 'overview' ? <SessionOverview state={state} />
              : <SessionExercise state={state} />}
        </motion.div>
      </AnimatePresence>
      {showFooter && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
          <div className="mx-auto w-full max-w-xl px-4 sm:px-6">
            <FinishWorkoutButton state={state} />
          </div>
        </footer>
      )}
    </div>
  )
}
