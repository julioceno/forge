import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { MinimizedTimer } from '../../../components/forge/timers/minimized-timer'
import { TimeAdjustments } from '../../../components/forge/timers/time-adjustments'
import { TimerCard } from '../../../components/forge/timers/timer-card'
import { TimerPanel } from '../../../components/forge/timers/timer-panel'
import { useTimer } from '../../../components/forge/timers/use-timer'
import { WorkoutTimerHeader } from '../../../components/forge/timers/workout-timer-header'
import { Panel } from '../../layout/panel'

export function Timers({ announce }: { announce: (message: string) => void }) {
  const workout = useTimer({ initialSeconds: 1514, resetSeconds: 0 })
  const rest = useTimer({ initialSeconds: 92, countdown: true })
  const [minimized, setMinimized] = useState(true)
  const [duration, setDuration] = useState(90)
  const example = useRef<HTMLDivElement>(null)
  const startExamples = useEffectEvent(() => {
    if (!workout.running) workout.toggle()
    if (!rest.running) rest.toggle()
  })

  useEffect(() => {
    if (!example.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      startExamples()
    })
    observer.observe(example.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={example} className="grid gap-x-4 gap-y-6 md:grid-cols-2">
      <Panel bare title="Indicador fixo de treino" className="sticky top-0 z-10 bg-background pb-2 md:col-span-2">
        <WorkoutTimerHeader seconds={workout.seconds} onBack={() => announce('Voltar do indicador')} onOptions={() => announce('Opções do cronômetro')} />
      </Panel>
      <Panel bare title="Cronômetro de treino (total)">
        <TimerCard label="Tempo total" seconds={workout.seconds} running={workout.running} onToggle={workout.toggle} onReset={workout.reset} />
      </Panel>
      <Panel bare title="Cronômetro de descanso">
        <TimerCard label="Descanso" seconds={rest.seconds} running={rest.running} finished={rest.seconds === 0} onToggle={rest.toggle} onReset={rest.reset} />
      </Panel>
      <Panel bare title="Bottom sheet de timer"><TimerPanel /></Panel>
      <Panel bare title="Timer minimizado">
        {minimized ? <MinimizedTimer label="Descanso" seconds={rest.seconds} running={rest.running} onToggle={rest.toggle} onClose={() => setMinimized(false)} />
          : <Button variant="secondary" onClick={() => setMinimized(true)}>Mostrar timer minimizado</Button>}
      </Panel>
      <Panel bare title="Controles de tempo" className="md:col-span-2"><TimeAdjustments seconds={duration} onChange={setDuration} /></Panel>
    </div>
  )
}
