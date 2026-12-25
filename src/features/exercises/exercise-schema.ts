import * as z from 'zod/mini'

export const muscles = [
  'Peitoral', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraços', 'Quadríceps',
  'Posteriores de coxa', 'Glúteos', 'Panturrilhas', 'Abdômen', 'Outros',
] as const

export const equipmentOptions = [
  'Barra', 'Halteres', 'Máquina', 'Polia', 'Banco', 'Kettlebell', 'Elástico', 'Peso corporal',
  'Smith', 'Barra fixa', 'Anilhas', 'Roda abdominal', 'Step / caixa', 'Leg press',
  'Cadeira extensora / flexora', 'Banco Scott', 'Hack squat', 'Cadeira abdutora / adutora',
  'Voador', 'Mesa flexora', 'Máquina de panturrilha', 'Outros',
] as const

export const exerciseSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1)),
  muscle: z.enum(muscles),
  equipment: z.enum(equipmentOptions),
})

export type ExerciseInput = z.infer<typeof exerciseSchema>

export type RegisteredExercise = ExerciseInput & {
  id: string
  createdAt: number
}

export function normalizeExerciseName(name: string) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR')
}
