import type { ReactElement } from 'react'
import { Button } from '../../components/forge/actions/button'
import { EquipmentIcon } from '../../components/forge/exercise/equipment-icon'
import { Input } from '../../components/forge/fields/input'
import { BottomSheet } from '../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../components/forge/surfaces/list-row'
import { ExerciseOptionSheet } from '../exercises/exercise-option-sheet'
import { equipmentOptions, muscles, type RegisteredExercise } from '../exercises/exercise-schema'
import { ExerciseSearch } from '../exercises/exercise-search'
import { useExercisePicker } from './use-exercise-picker'

export function ExercisePickerContent({ onPick }: { onPick: (exercise: RegisteredExercise) => void }) {
  const state = useExercisePicker(onPick)
  const { query, group, setQuery, setGroup, items, creating, setCreating, draft, setDraft, error, saving, submit, valid } = state

  return (
    <div className="grid gap-3">
      {creating ? (
        <form className="grid gap-3" onSubmit={submit}>
          <Input label="Nome do exercício" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          <ExerciseOptionSheet label="Grupo muscular" value={draft.muscle as (typeof muscles)[number] | ''} options={muscles}
            onChange={(muscle) => setDraft({ ...draft, muscle })} renderIcon={() => null} />
          <ExerciseOptionSheet label="Equipamento" value={draft.equipment as (typeof equipmentOptions)[number] | ''} options={equipmentOptions}
            onChange={(equipment) => setDraft({ ...draft, equipment })}
            renderIcon={(equipment) => equipment && <EquipmentIcon equipment={equipment} />} />
          <Button type="submit" disabled={!valid} loading={saving}>Cadastrar e adicionar</Button>
          <Button variant="ghost" onClick={() => setCreating(false)}>Voltar à biblioteca</Button>
        </form>
      ) : (
        <>
          <ExerciseSearch query={query} group={group} onQuery={setQuery} onGroup={setGroup} />
          {items.map((exercise) => (
            <ListRow key={exercise.id} title={exercise.name} description={exercise.equipment}
              icon={<EquipmentIcon equipment={exercise.equipment} />} onClick={() => onPick(exercise)} />
          ))}
          {!items.length && <p className="text-sm text-text-secondary">Nenhum exercício encontrado.</p>}
          <Button variant="secondary" onClick={() => setCreating(true)}>Cadastrar novo exercício</Button>
        </>
      )}
      {error && <p role="alert" className="text-error">{error}</p>}
    </div>
  )
}

export function WorkoutExercisePicker({ trigger, onPick, title = 'Adicionar exercício' }: {
  trigger: ReactElement
  onPick: (exercise: RegisteredExercise) => void
  title?: string
}) {
  return (
    <BottomSheet title={title} trigger={trigger}>
      {(_finish, finishThen) => <ExercisePickerContent onPick={(exercise) => finishThen(() => onPick(exercise))} />}
    </BottomSheet>
  )
}
