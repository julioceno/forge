import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { Button } from '../actions/button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'
import { TimerDisplay } from './timer-display'

export function TimerCard({ label, seconds, running, finished, onToggle, onReset }: {
  label: string; seconds: number; running: boolean; finished?: boolean; onToggle: () => void; onReset: () => void
}) {
  return (
    <Card className="space-y-4 border-control-border">
      <div className="flex items-start gap-3">
        <IconTile accent className="size-13 [&_svg]:size-7"><Timer aria-hidden="true" /></IconTile>
        <div className="min-w-0">
          <p className="text-sm text-text-secondary">{label}</p>
          <TimerDisplay label={label} seconds={seconds} className="block text-4xl leading-tight sm:text-5xl" />
          {finished && <p role="status" className="text-sm text-primary">Descanso concluído</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button icon={running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />} onClick={onToggle}>{running ? 'Pausar' : 'Iniciar'}</Button>
        <Button variant="secondary" icon={<RotateCcw aria-hidden="true" />} className="px-2" onClick={onReset}>Reiniciar</Button>
      </div>
    </Card>
  )
}
