import { CalendarDays } from 'lucide-react'
import { WorkoutLinkRow } from '../workout-link-row/workout-link-row'
import { workoutTotals, type WorkoutRecord } from '../workout-model'

export function WorkoutHistoryList({ history, limit }: { history: WorkoutRecord[]; limit?: number }) {
  const records = [...history].sort((a, b) => b.performedAt - a.performedAt).slice(0, limit)

  return (
    <ul className="grid gap-2">
      {records.map((item) => (
        <li key={item.id}>
          <WorkoutLinkRow
            to={`/app/historico/${item.id}`}
            title={item.name}
            icon={<CalendarDays aria-hidden="true" />}
            description={`${new Date(item.performedAt).toLocaleDateString('pt-BR')} · ${workoutTotals(item.exercises).sets} séries`}
          />
        </li>
      ))}
    </ul>
  )
}
