import { ChevronLeft, Ellipsis, Timer } from 'lucide-react'
import { IconButton } from '../actions/icon-button'
import { Card } from '../surfaces/card'
import { TimerDisplay } from './timer-display'

export function WorkoutTimerHeader({ seconds, onBack, onOptions }: {
  seconds: number; onBack: () => void; onOptions: () => void
}) {
  return (
    <Card className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-control-border p-2">
      <IconButton variant="secondary" aria-label="Voltar do indicador" icon={<ChevronLeft aria-hidden="true" />} onClick={onBack} />
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center">
        <Timer aria-hidden="true" className="size-6 text-primary" />
        <span className="text-sm">Tempo total</span>
        <TimerDisplay label="Tempo total no indicador" seconds={seconds} className="text-xl" />
      </div>
      <IconButton variant="secondary" aria-label="Opções do cronômetro" icon={<Ellipsis aria-hidden="true" />} onClick={onOptions} />
    </Card>
  )
}
