import { CirclePlus, Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { Button } from '../actions/button'
import { Stepper } from '../fields/stepper'
import { BottomSheet } from '../overlays/bottom-sheet'
import { IconTile } from '../surfaces/icon-tile'
import { TimerDisplay } from './timer-display'
import { formatTime, useTimer } from './use-timer'

export function TimerPanel({ initialSeconds = 92 }: { initialSeconds?: number }) {
  const timer = useTimer({ initialSeconds, countdown: true })
  return (
    <BottomSheet title="Cronômetro" trigger={<Button variant="secondary" className="w-full">Abrir cronômetro</Button>}
      footer={<Button className="w-full" icon={timer.running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        disabled={timer.seconds === 0} onClick={timer.toggle}>{timer.running ? 'Pausar timer' : 'Iniciar timer'}</Button>}>
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-3">
          <IconTile accent><Timer aria-hidden="true" /></IconTile>
          <TimerDisplay label="Cronômetro configurável" seconds={timer.seconds} className="text-5xl" />
        </div>
        <Stepper label="Tempo do cronômetro" value={timer.seconds} step={15} formatValue={formatTime} disabled={timer.running} onChange={timer.setSeconds} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" icon={<CirclePlus aria-hidden="true" />} onClick={() => timer.setSeconds(timer.seconds + 15)}>Adicionar 15s</Button>
          <Button variant="secondary" icon={<RotateCcw aria-hidden="true" />} onClick={timer.reset}>Reiniciar</Button>
        </div>
      </div>
    </BottomSheet>
  )
}
