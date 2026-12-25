import { ArrowRight, ChevronLeft, Dumbbell, Info, LockKeyhole, SquarePlus } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import logo from '../../assets/brand/forge-logo-horizontal.svg'
import { Button } from '../../components/forge/actions/button'
import { IconButton } from '../../components/forge/actions/icon-button'
import { FeedbackBanner } from '../../components/forge/feedback/feedback-banner'
import { StepIndicator } from '../../components/forge/navigation/step-indicator'
import { RadioChoice } from '../../components/forge/selection/radio-choice'
import { RadioChoices } from '../../components/forge/selection/radio-choices'
import { useNativeAppBehavior } from '../../app/use-native-app-behavior'
import type { LibraryChoice, OnboardingProgress } from '../../storage/onboarding'
import { WelcomePreview } from './welcome-preview'
import { RoutinePreview } from './routine-preview'
import { useOnboardingFocus } from './use-onboarding-focus'

type OnboardingScreenProps = {
  progress: OnboardingProgress
  busy: boolean
  direction: number
  error: string
  onSelect: (choice: LibraryChoice) => void
  onAdvance: (step: 1 | 2 | 3) => void
  onFinish: (createRoutine: boolean) => void
}

export function OnboardingScreen({ progress, busy, direction, error, onSelect, onAdvance, onFinish }: OnboardingScreenProps) {
  const { step, choice } = progress
  const appBehavior = useNativeAppBehavior(true)
  const reduced = useReducedMotion()
  const { heading, content } = useOnboardingFocus(step)
  const title = step === 1 ? 'Bem-vindo ao Forge' : step === 2 ? 'Prepare sua biblioteca' : 'Sua primeira ficha'
  const headingClass = 'text-[clamp(1.55rem,7vw,2rem)] leading-tight font-bold tracking-tight outline-none'
  return (
    <div ref={appBehavior} data-forge-app data-forge-onboarding
      className="fixed inset-0 flex flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col px-5 sm:px-7">
        <header className="relative flex h-16 shrink-0 items-center justify-center">
          {step > 1 && <IconButton aria-label="Voltar" variant="ghost" icon={<ChevronLeft aria-hidden="true" />}
            className="absolute left-0 -ml-2 [&_svg]:size-6" disabled={busy} onClick={() => onAdvance(step === 3 ? 2 : 1)} />}
          <StepIndicator step={step} total={3} />
        </header>
        <main ref={content} className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain outline-none">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.section key={step} custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 44 }),
                visible: { opacity: 1, x: 0, pointerEvents: 'auto' },
                exit: (d: number) => ({ opacity: 0, x: -d * 30, pointerEvents: 'none' }),
              }}
              initial={reduced ? false : 'enter'} animate="visible" exit={reduced ? undefined : 'exit'}
              transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={step === 1 ? 'flex min-h-full flex-col items-center gap-6 py-5 text-center' : 'flex min-h-full flex-col gap-6 py-5'}>
              {step === 1 && <motion.img src={logo} alt="Forge" draggable={false}
                className="mt-2 w-44 sm:w-52" initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.25 }} />}
              <div>
                <h1 ref={heading} tabIndex={-1} className={headingClass}>{title}</h1>
                <p className="mt-2 text-base leading-relaxed text-text-secondary">
                  {step === 1 ? 'Organize seus treinos, registre suas séries e acompanhe sua evolução.' :
                    step === 2 ? 'Como você quer começar?' : 'Monte seu treino do seu jeito.'}
                </p>
              </div>
              {step === 1 ? <>
                <WelcomePreview />
                <p className="mt-auto flex items-center justify-center gap-2 pb-1 text-center text-xs text-text-secondary sm:text-sm">
                  <LockKeyhole aria-hidden="true" className="size-4 shrink-0" /> Sem cadastro. Seus dados ficam com você.
                </p>
              </> : step === 2 ? <>
                <RadioChoices aria-label="Biblioteca de exercícios" value={choice} disabled={busy}
                  onValueChange={(value) => onSelect(value as LibraryChoice)} className="grid gap-3">
                  <RadioChoice variant="card" label="Biblioteca pronta" value="starter" badge="Recomendado"
                    icon={<Dumbbell className="text-primary" />} description="Exercícios comuns para você começar mais rápido." />
                  <RadioChoice variant="card" label="Começar do zero" value="empty" icon={<SquarePlus />}
                    description="Cadastre seus próprios exercícios." />
                </RadioChoices>
                <p className="flex items-center justify-center gap-2 text-center text-sm text-text-secondary">
                  <Info aria-hidden="true" className="size-4 shrink-0" /> Você pode adicionar exercícios depois.
                </p>
              </> : <>
                <RoutinePreview />
                {choice === 'empty' && <p className="flex items-center gap-2 text-sm text-text-secondary">
                  <Info aria-hidden="true" className="size-4 shrink-0" /> Comece cadastrando um exercício na biblioteca para preencher sua ficha.
                </p>}
              </>}
            </motion.section>
          </AnimatePresence>
        </main>
        <footer className="shrink-0 space-y-2 bg-background pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {error && <FeedbackBanner variant="error" title="Não foi possível continuar" description={error} />}
          <Button className="relative min-h-14 w-full text-base" loading={busy}
            loadingLabel="Salvando…" onClick={() => step === 3 ? onFinish(true) : onAdvance(step === 1 ? 2 : 3)}>
            {step === 1 ? 'Começar' : step === 2 ? 'Continuar' : 'Criar minha primeira ficha'}
            {step < 3 && !busy && <ArrowRight aria-hidden="true" className="absolute right-4" />}
          </Button>
          {step === 3 && <Button variant="ghost" className="w-full text-text-secondary" disabled={busy}
            onClick={() => onFinish(false)}>Explorar o Forge</Button>}
        </footer>
      </div>
    </div>
  )
}
