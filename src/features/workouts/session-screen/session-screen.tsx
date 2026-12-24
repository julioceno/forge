import { ChevronLeft, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { useSessionScreen } from '../hooks/use-session-screen'
import { SessionMenu } from '../session-menu/session-menu'
import { SessionOverview } from '../session-overview/session-overview'
import { SessionExercise } from '../session-exercise/session-exercise'
import { FinishWorkoutButton } from '../finish-workout-button/finish-workout-button'
import { SessionReview } from '../session-review/session-review'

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
