import { BicepsFlexed } from 'lucide-react'
import type { ExerciseInput } from '../../../features/exercises/exercise-schema'

type Muscle = ExerciseInput['muscle']

const muscleIcons: Record<Exclude<Muscle, 'Bíceps'>, string> = {
  Peitoral: 'peitoral',
  Costas: 'costas',
  Ombros: 'ombros',
  'Tríceps': 'triceps',
  'Antebraços': 'antebracos',
  'Quadríceps': 'quadriceps',
  'Posteriores de coxa': 'posteriores-de-coxa',
  'Glúteos': 'gluteos',
  Panturrilhas: 'panturrilhas',
  'Abdômen': 'abdomen',
  Outros: 'outros',
}

const svgProps = {
  viewBox: '0 0 24 24',
  width: 24,
  height: 24,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function MuscleIcon({ type, className }: { type: Muscle | ''; className?: string }) {
  if (type === 'Bíceps') return <BicepsFlexed {...svgProps} className={className} />

  const icon = type && Object.hasOwn(muscleIcons, type) ? muscleIcons[type] : muscleIcons.Outros
  return (
    <svg {...svgProps} className={className}>
      <use href={`${import.meta.env.BASE_URL}icons/muscle/${icon}.svg`} />
    </svg>
  )
}
