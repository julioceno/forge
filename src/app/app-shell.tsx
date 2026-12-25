import { ChartNoAxesColumnIncreasing, Dumbbell, House, Layers, Settings } from 'lucide-react'
import { useContext, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLocation } from 'react-router'
import { UpdateNotice } from '../components/forge/interface/update-notice'
import { WorkoutContext } from '../features/workouts/hooks/workout-context'
import { usePwaUpdate } from './use-pwa-update'
import { Outlet } from 'react-router'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../components/forge/actions/icon-button'
import { AppHeader } from '../components/forge/navigation/app-header'
import { BottomNavigation } from '../components/forge/navigation/bottom-navigation'
import { ActiveWorkoutIndicator } from '../features/workouts/active-workout-indicator/active-workout-indicator'
import { RestTimerSheet } from '../features/workouts/rest-timer-sheet/rest-timer-sheet'
import { useAppShell } from './use-app-shell'
import { useRouteMotion } from './use-route-motion'
import { useNativeAppBehavior } from './use-native-app-behavior'

const mainNavigation = [
  { value: 'inicio', label: 'Início', href: '/app', icon: <House aria-hidden="true" /> },
  { value: 'exercicios', label: 'Exercícios', href: '/app/exercicios', icon: <Dumbbell aria-hidden="true" /> },
  { value: 'fichas', label: 'Fichas', href: '/app/fichas', icon: <Layers aria-hidden="true" /> },
  { value: 'progresso', label: 'Evolução', href: '/app/evolucao', icon: <ChartNoAxesColumnIncreasing aria-hidden="true" /> },
  { value: 'ajustes', label: 'Ajustes', href: '/app/ajustes', icon: <Settings aria-hidden="true" /> },
] as const

const previewNavigation = [
  { ...mainNavigation[0], href: '#inicio' },
  { ...mainNavigation[1], value: 'treinos', label: 'Treinos', href: '#treinos' },
  { ...mainNavigation[3], href: '#progresso' },
  { ...mainNavigation[4], href: '#ajustes' },
] as const

export function AppShell({ children }: { children?: ReactNode }) {
  const preview = children !== undefined
  const location = useLocation()
  const workout = useContext(WorkoutContext)
  const update = usePwaUpdate(!preview, Boolean(workout?.session), location.pathname)
  const reducedMotion = useReducedMotion()
  const appBehavior = useNativeAppBehavior(!preview)
  const { notice, main, atHome, active, detail, inWorkout, showSettings, changePage, rememberScroll } = useAppShell(preview, mainNavigation)
  useRouteMotion(main, !preview)

  return (
    <div ref={appBehavior} data-forge-app={preview ? undefined : true} className="fixed inset-0 flex flex-col overflow-clip bg-background pt-[env(safe-area-inset-top)]">
      <a
        href="#conteudo-app"
        className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:p-3"
      >Ir para o conteúdo</a>
      <div id="ajustes" className="relative z-10 mx-auto w-full max-w-xl shrink-0 px-4 sm:px-6">
        <AppHeader
          variant="app"
          className={twMerge('min-h-17 rounded-none border-0 bg-background px-0 [&_img]:ml-0', inWorkout && '[&_img]:invisible')}
          actions={atHome && <IconButton variant="secondary" className="rounded-full border-primary/30 bg-primary-muted text-primary"
            aria-label="Abrir ajustes" icon={<Settings aria-hidden="true" />} onClick={showSettings} />}
        />
        {!preview && <ActiveWorkoutIndicator />}
      </div>
      {!preview && <div className="mx-auto flex w-full max-w-xl justify-end px-4 empty:hidden"><RestTimerSheet insideWorkout={inWorkout} /></div>}
      <AnimatePresence initial={false} onExitComplete={update.applyAfterExit}>
        {update.visible && <motion.div key="pwa-update" className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6"
          initial={reducedMotion ? false : { y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { y: -24, opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
          transition={{ duration: reducedMotion ? 0 : 0.3, ease: 'easeOut' }}>
          <div className="pointer-events-auto"><UpdateNotice onUpdate={update.requestUpdate} onDismiss={update.dismiss} loading={update.applying} /></div>
        </motion.div>}
      </AnimatePresence>
      <main
        ref={main}
        id="conteudo-app"
        data-forge-page={preview ? undefined : true}
        tabIndex={-1}
        onScroll={rememberScroll}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain outline-none [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent]"
      >
        <div
          id="inicio"
          className={twMerge('mx-auto w-full max-w-xl px-4 pt-4 sm:px-6',
          detail ? 'flex min-h-full flex-col pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(5.75rem+env(safe-area-inset-bottom))]',
          !atHome && !detail && 'flex min-h-full flex-col')}
        >
          {children ?? <Outlet />}
        </div>
      </main>
      <div
        role="status"
        className={notice ? 'pointer-events-none fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 mx-auto w-fit max-w-sm rounded-control border border-control-border bg-surface-elevated px-3 py-2 text-sm shadow-lg' : 'sr-only'}
      >
        {notice}
      </div>
      {!detail && <BottomNavigation label="Navegação principal" value={active}
        items={preview ? previewNavigation : mainNavigation} onChange={changePage} floating
        className="max-w-[34rem] bg-surface-elevated/95 shadow-black/60 backdrop-blur-sm [&_a]:min-h-12 [&_a_svg]:size-6" />}
    </div>
  )
}
