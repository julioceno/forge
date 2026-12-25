import { ChevronLeft, Dumbbell, Layers } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { MuscleIcon } from '../../../components/forge/exercise/muscle-icon'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { Input } from '../../../components/forge/fields/input'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { DiscardDialog } from '../../../components/forge/overlays/discard-dialog'
import { ExerciseOptionSheet } from '../exercise-option-sheet/exercise-option-sheet'
import { equipmentOptions, muscles, type RegisteredExercise } from '../exercise-schema'
import { useExerciseForm } from './use-exercise-form'

export function ExerciseFormScreen({ exercise }: { exercise?: RegisteredExercise }) {
  const {
    values, saving, error, valid, discardOpen, keepEditing, discardChanges, closeForm,
    update, submit,
  } = useExerciseForm(exercise)

  return (
    <form onSubmit={submit} noValidate className="flex min-h-full flex-1 flex-col gap-5">
      <div>
        <div className="flex items-center gap-2">
          <IconButton
            variant="ghost"
            className="-ml-2 text-text-primary"
            icon={<ChevronLeft aria-hidden="true" />}
            aria-label={exercise ? "Voltar ao exercício" : "Voltar à biblioteca"}
            onClick={closeForm}
          />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{exercise ? 'Editar exercício' : 'Novo exercício'}</h1>
        </div>
        <p className="text-sm text-text-secondary">{exercise ? 'Atualize as informações do exercício.' : 'Cadastre um exercício personalizado.'}</p>
      </div>
      <Input
        label="Nome do exercício"
        name="exerciseName"
        placeholder="Ex.: Supino reto"
        autoComplete="off"
        required
        value={values.name}
        onChange={(event) => update({ name: event.target.value })}
      />
      <ExerciseOptionSheet
        label="Grupo muscular"
        value={values.muscle}
        options={muscles}
        renderIcon={(option) => <MuscleIcon type={option} />}
        onChange={(muscle) => update({ muscle })}
      />
      <ExerciseOptionSheet
        label="Equipamento"
        value={values.equipment}
        options={equipmentOptions}
        renderIcon={(option) => option ? <EquipmentIcon equipment={option} /> : <Dumbbell aria-hidden="true" />}
        onChange={(equipment) => update({ equipment })}
      />
      <Card className="flex items-center gap-3">
        <IconTile accent>{values.equipment ? <EquipmentIcon equipment={values.equipment} /> : <Layers aria-hidden="true" />}</IconTile>
        <div>
          <p className="font-bold">Ícone automático</p>
          <p className="mt-0.5 text-sm text-text-secondary">O ícone é definido pelo equipamento selecionado.</p>
        </div>
      </Card>
      <div className="sticky bottom-0 z-10 mt-auto space-y-2 bg-background pb-2 pt-2">
        {error && <FeedbackBanner variant="error" title="Exercício não salvo" description={error} />}
        <Button
          type="submit"
          className="w-full"
          disabled={!valid}
          loading={saving}
          loadingLabel="Salvando exercício…"
        >{exercise ? 'Salvar alterações' : 'Salvar exercício'}</Button>
      </div>
      <DiscardDialog
        description="Os dados deste exercício ainda não foram salvos."
        open={discardOpen}
        saving={saving}
        onKeep={keepEditing}
        onDiscard={discardChanges}
      />
    </form>
  )
}
