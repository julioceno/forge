import { CircleCheck } from 'lucide-react'
import { Card } from '../../../components/forge/surfaces/card'
import { clockText } from '../hooks/use-clock'
import { workoutTotals, type WorkoutExercise } from '../workout-model'

export function WorkoutSummary({ name, performedAt, duration, exercises }: {
  name: string
  performedAt: number
  duration?: number
  exercises: WorkoutExercise[]
}) {
  const totals = workoutTotals(exercises)
  return (
    <div className="grid gap-4">
      <div className="text-center">
        <CircleCheck className="mx-auto mb-2 size-9 text-primary" aria-hidden="true" />
        <h1 className="text-2xl font-bold">Resumo do treino</h1>
        <p className="font-semibold">{name}</p>
        <time dateTime={new Date(performedAt).toISOString()} className="text-sm text-text-secondary">
          {new Date(performedAt).toLocaleDateString('pt-BR')}
        </time>
      </div>
      <Card>
        <dl className="grid gap-2 text-sm">
          {[
            ['Tempo total', duration === undefined ? 'Não informado' : clockText(duration)],
            ['Exercícios', totals.exercises],
            ['Séries', totals.sets],
            ['Volume total', `${totals.volume.toLocaleString('pt-BR')} kg`],
          ].map(([label, value]) => (
            <div className="flex justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0" key={label}>
              <dt>{label}</dt><dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <ul className="grid gap-2" aria-label="Exercícios realizados">
        {exercises.filter(({ sets }) => sets.some(({ done }) => done)).map((item) => (
          <li key={item.id}>
            <Card>
              <h2 className="font-bold">{item.name}</h2>
              <p className="text-sm text-text-secondary">{item.muscle} · {item.equipment}</p>
              <p className="mt-1 text-sm">
                {item.sets.filter(({ done }) => done).map(({ reps, weightKg }) => weightKg === undefined ? `${reps} reps` : `${reps} × ${weightKg.toLocaleString('pt-BR')} kg`).join(' · ')}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
