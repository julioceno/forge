import { Pause, Play, Timer, X } from 'lucide-react'
import { IconButton } from '../actions/icon-button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'
import { TimerDisplay } from './timer-display'

export function MinimizedTimer({ label, seconds, running, onToggle, onClose }: {
  label: string; seconds: number; running: boolean; onToggle: () => void; onClose: () => void
}) {
  return (
    <Card className="flex items-center gap-2 border-control-border p-2">
      <IconTile accent><Timer aria-hidden="true" /></IconTile>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 text-sm">
        {label}<TimerDisplay label={`${label} minimizado`} seconds={seconds} className="text-lg" />
      </div>
      <IconButton variant="secondary" icon={running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        aria-label={running ? 'Pausar timer minimizado' : 'Iniciar timer minimizado'} onClick={onToggle} />
      <IconButton variant="secondary" icon={<X aria-hidden="true" />} aria-label="Dispensar timer minimizado" onClick={onClose} />
    </Card>
  )
}
