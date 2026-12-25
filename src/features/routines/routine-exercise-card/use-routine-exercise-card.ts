import { useId, useRef, useState } from 'react'
import { exerciseDraftValid, parseExerciseDraft, type ExerciseDraft } from '../routine-schema'

export function useRoutineExerciseCard(value: ExerciseDraft, onChange: (id: string, patch: Partial<ExerciseDraft>) => void, onRemove: (id: string) => void) {
  const indicatorsId = useId()
  const [draft, setDraft] = useState(value)
  const menuTrigger = useRef<HTMLButtonElement | null>(null)
  const parsed = parseExerciseDraft(value)
  const indicators = [
    { label: 'Séries', value: String(value.sets) },
    { label: 'Reps', value: value.reps || '—' },
    { label: 'Carga', value: parsed.weightKg === undefined ? '—' : `${parsed.weightKg.toLocaleString('pt-BR')} kg` },
    { label: 'Descanso', value: parsed.restSeconds === undefined ? '—' : `${parsed.restSeconds} s` },
  ]
  const validation = parseExerciseDraft(draft)
  const invalidReps = validation.repsMin < 1 || (validation.repsMax !== undefined && validation.repsMax < validation.repsMin)
  const errors = {
    reps: invalidReps ? 'Use um número ou intervalo válido.' : undefined,
    weight: validation.weightKg === -1 ? 'Informe uma carga válida.' : undefined,
    rest: validation.restSeconds === -1 ? 'Informe segundos inteiros.' : undefined,
  }
  const canApply = exerciseDraftValid(draft)

  function resetDraft() {
    setDraft(value)
  }

  function updateDraft(patch: Partial<ExerciseDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function apply(finish: () => void) {
    if (!canApply) return
    onChange(value.exerciseId, draft)
    finish()
  }

  function requestRemove(trigger: HTMLButtonElement | null, showConfirmation: () => void) {
    menuTrigger.current = trigger
    showConfirmation()
  }

  function restoreMenuFocus(event: Event) {
    event.preventDefault()
    const target = menuTrigger.current?.isConnected ? menuTrigger.current : document.getElementById('routine-exercises-title')
    target?.focus({ preventScroll: true })
  }

  return {
    draft, indicators, indicatorsId, errors, canApply, resetDraft, updateDraft, apply, requestRemove, restoreMenuFocus,
    remove: () => onRemove(value.exerciseId),
  }
}
