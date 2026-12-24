import { Timer } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Input } from '../../../components/forge/fields/input'
import { TimerDisplay } from '../../../components/forge/timers/timer-display'
import { useRestTimer } from './use-rest-timer'
import { useWorkout } from '../hooks/use-workout'

export function RestTimerSheet({ insideWorkout }: { insideWorkout: boolean }) {
  const { session } = useWorkout()
  const suggested = session?.exercises.find(({ id }) => id === session.selected)?.restSeconds || 60
  const { rest, remaining, running, duration, setLength, start, toggle, adjust, cancel, active } = useRestTimer(suggested)
  if (!session || session.phase === 'review' || (!insideWorkout && !rest)) return null
  return (
    <BottomSheet title="Timer de descanso" trigger={
      <Button variant="ghost" className="min-h-11 text-xs" icon={<Timer aria-hidden="true" />}>
        {rest ? (remaining > 0 ? <TimerDisplay seconds={remaining} label="Descanso" /> : <span role="status">Descanso concluído</span>) : 'Descanso'}
      </Button>
    }>
      {(finish) => (
        <div className="grid gap-3">
          {rest && (
            <>
              <TimerDisplay seconds={remaining} label="Descanso" className="text-center text-3xl" />
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => adjust(-15)}>−15 s</Button>
                <Button variant="secondary" onClick={() => adjust(15)}>+15 s</Button>
                <Button variant="secondary" disabled={!active || !remaining} onClick={toggle}>{running ? 'Pausar' : 'Retomar'}</Button>
                <Button variant="secondary" disabled={!active} onClick={() => start(rest.duration)}>Reiniciar</Button>
              </div>
              <Button variant="ghost" onClick={cancel}>Cancelar descanso</Button>
            </>
          )}
          <Input label="Duração (segundos)" kind="number" integer value={duration || ''}
            onChange={(event) => {
              const seconds = Number(event.target.value)
              if (Number.isSafeInteger(seconds) && seconds >= 0) setLength(seconds)
            }} />
          <div className="grid grid-cols-3 gap-2">
            {[30, 60, 90].map((seconds) => (
              <Button variant="secondary" key={seconds} aria-pressed={duration === seconds} onClick={() => setLength(seconds)}>{seconds} s</Button>
            ))}
          </div>
          <Button disabled={!active || !duration} onClick={() => { start(); finish() }}>Iniciar descanso</Button>
          <Button variant="ghost" onClick={finish}>Minimizar</Button>
        </div>
      )}
    </BottomSheet>
  )
}
