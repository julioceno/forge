import { CircleCheck, Goal } from 'lucide-react'
import { WeeklyGoal } from '../progress/weekly-goal'
import { Card } from '../surfaces/card'
import { ListRow } from '../surfaces/list-row'

export function WeeklyGoalCard({ completed, target, onConfigure }: {
  completed: number; target?: number; onConfigure?: () => void
}) {
  if (target === undefined || target <= 0) {
    return (
      <ListRow title="Defina sua meta semanal" description="Treine no seu próprio ritmo."
        icon={<Goal aria-hidden="true" />} compactIcon onClick={onConfigure} chevron={Boolean(onConfigure)}
        className="rounded-control border-0" />
    )
  }
  const remaining = target - completed
  return (
    <Card className="space-y-2 border-0 p-3 sm:p-4">
      <WeeklyGoal completed={completed} target={target} compact />
      {remaining > 0 ? (
        <p className="text-xs text-text-secondary">{remaining === 1
          ? 'Falta 1 treino para atingir sua meta.'
          : `Faltam ${remaining} treinos para atingir sua meta.`}</p>
      ) : (
        <p className="flex items-center gap-1.5 text-xs text-primary">
          <CircleCheck aria-hidden="true" className="size-3.5 shrink-0" />Meta semanal atingida!
        </p>
      )}
    </Card>
  )
}
