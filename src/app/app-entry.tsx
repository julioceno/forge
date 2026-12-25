import { FeedbackBanner } from '../components/forge/feedback/feedback-banner'
import { OnboardingScreen } from '../features/onboarding/onboarding-screen'
import { useOnboarding } from '../features/onboarding/use-onboarding'
import { WorkoutProvider } from '../features/workouts/workout-provider/workout-provider'
import { AppShell } from './app-shell'
import { useStartupReady } from './splash/use-startup-ready'

export function AppEntry() {
  const { state, busy, error, direction, retry, select, advance, finish } = useOnboarding()
  useStartupReady(state !== 'complete' && Boolean(state || error))
  if (state === 'complete') return <WorkoutProvider><AppShell /></WorkoutProvider>
  if (!state) return <>
    <div className="fixed inset-0 bg-background" aria-busy={!error} />
    {error && <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto max-w-md">
      <FeedbackBanner variant="error" title="Falha no armazenamento" description={error}
        action={{ label: 'Tentar novamente', onClick: () => void retry() }} />
    </div>}
  </>
  return <OnboardingScreen progress={state} busy={busy} direction={direction} error={error}
    onSelect={select} onAdvance={(step) => void advance(step)} onFinish={(create) => void finish(create)} />
}
