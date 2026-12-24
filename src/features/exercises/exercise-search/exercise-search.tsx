import { Input } from '../../../components/forge/fields/input'
import { FilterChip } from '../../../components/forge/selection/filter-chip'
import { muscles, normalizeExerciseName, type RegisteredExercise } from '../exercise-schema'

const legs = ['Quadríceps', 'Posteriores de coxa', 'Glúteos', 'Panturrilhas']
const groups = [
  { value: '', label: 'Todos' },
  { value: 'Peitoral', label: 'Peito' },
  { value: 'Costas', label: 'Costas' },
  { value: 'Pernas', label: 'Pernas' },
  { value: 'Ombros', label: 'Ombros' },
  ...muscles.filter((muscle) => !['Peitoral', 'Costas', 'Ombros'].includes(muscle)).map((muscle) => ({
    value: muscle, label: muscle,
  })),
]

export function exerciseGroup(value: string | null) {
  return groups.find((option) => option.value === value)?.value ?? ''
}

export function filterExercises(exercises: readonly RegisteredExercise[], query: string, group: string) {
  const normalized = normalizeExerciseName(query)
  return exercises.filter((exercise) =>
    normalizeExerciseName(exercise.name).includes(normalized)
    && (!group || (group === 'Pernas' ? legs.includes(exercise.muscle) : exercise.muscle === group)),
  )
}

export function ExerciseSearch({ query, group, onQuery, onGroup }: {
  query: string; group: string; onQuery: (query: string) => void; onGroup: (group: string) => void
}) {
  return <>
    <Input
      label="Buscar exercício"
      hideLabel
      kind="search"
      placeholder="Buscar exercício"
      value={query}
      onChange={(event) => onQuery(event.target.value)}
    />
    <div
      role="group"
      aria-label="Filtrar por grupo muscular"
      className="flex gap-2 overflow-x-auto overscroll-x-contain py-1.5 [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent]"
    >
      {groups.map(({ value, label }) => (
        <FilterChip
          key={label}
          selected={group === value}
          className="shrink-0 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-text-on-primary"
          onClick={() => onGroup(value)}
        >{label}</FilterChip>
      ))}
    </div>
  </>
}
