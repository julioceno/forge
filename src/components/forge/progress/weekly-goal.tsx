import { Goal } from 'lucide-react'
import { useId } from 'react'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

export function WeeklyGoal({ completed, target }: { completed: number; target: number }) {
  const labelId = useId()
  const max = Math.max(1, target)
  return (
    <Card className="flex items-start gap-3 border-control-border">
      <IconTile accent className="size-13"><Goal aria-hidden="true" /></IconTile>
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p id={labelId} className="text-sm text-text-secondary">Meta semanal</p>
          <p className="text-lg font-bold">{target} {target === 1 ? 'treino' : 'treinos'} por semana</p>
        </div>
        <div className="flex items-center gap-3">
          <progress aria-labelledby={labelId} aria-valuetext={`${completed} de ${target} treinos`}
            value={Math.min(max, Math.max(0, completed))} max={max}
            className="h-3 min-w-0 flex-1 appearance-none overflow-hidden rounded-full bg-border accent-primary [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary" />
          <span aria-hidden="true" className="shrink-0 text-sm tabular-nums">{completed} / {target}</span>
        </div>
      </div>
    </Card>
  )
}
