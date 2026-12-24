import { ArrowRight, ChevronLeft, Dumbbell, Layers, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { ReorderableList } from '../../../components/forge/exercise/reorderable-list'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { Input } from '../../../components/forge/fields/input'
import { Textarea } from '../../../components/forge/fields/textarea'
import { DiscardDialog } from '../../../components/forge/overlays/discard-dialog'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { RoutineExerciseFields } from '../routine-exercise-fields/routine-exercise-fields'
import { RoutinePicker } from '../routine-picker/routine-picker'
import type { Routine } from '../routine-schema'
import { useRoutineEditor } from './use-routine-editor'

export function RoutineEditorScreen({ routine }: { routine?: Routine }) {
  const {
    step, title, descriptionHint, titleRef, screenRef, name, description, items, existing,
    moveNotice, saving, error, canContinue, canSave, hasInvalidExercises, discardOpen,
    keepEditing, discardChanges, back, continueFromName, setName, setDescription, add,
    rename, move, remove, update, addExercises, configure, save,
  } = useRoutineEditor(routine)

  return (
    <div ref={screenRef} className="flex min-h-full flex-1 flex-col gap-5 pb-2">
      <div>
        <IconButton
          variant="secondary"
          aria-label="Voltar"
          icon={<ChevronLeft aria-hidden="true" />}
          onClick={back}
        />
        <div className={step === 'name' ? 'mt-4 text-center' : 'mt-3'}>
          {step === 'name' && <IconTile accent className="mx-auto mb-3 size-16 [&_svg]:size-8"><Layers aria-hidden="true" /></IconTile>}
          <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none sm:text-3xl">{title}</h1>
          <p className="mx-auto mt-1 max-w-sm text-sm text-text-secondary">{descriptionHint}</p>
        </div>
      </div>
      {step === 'name' && (
        <form className="flex flex-col gap-5" onSubmit={continueFromName}>
          <Input
            label="Nome da ficha"
            value={name}
            required
            placeholder="Ex.: Treino A"
            onChange={(event) => setName(event.target.value)}
          />
          <Textarea
            label="Descrição (opcional)"
            value={description}
            placeholder="Ex.: Treino de peito, ombro e tríceps"
            onChange={(event) => setDescription(event.target.value)}
          />
          <Button className="w-full" type="submit" disabled={!canContinue}>
            Continuar <ArrowRight aria-hidden="true" />
          </Button>
        </form>
      )}
      {step === 'pick' && <RoutinePicker existing={existing} onAdd={add} />}
      {(step === 'order' || step === 'configure') && (
        <>
          <Card className="flex items-center gap-3 border-control-border p-3">
            <IconTile accent><Dumbbell aria-hidden="true" /></IconTile>
            <div className="min-w-0 flex-1">
              <p className="wrap-break-word font-bold">{name.trim()}</p>
              <p className="text-sm text-text-secondary">{items.length} {items.length === 1 ? 'exercício' : 'exercícios'}</p>
            </div>
            <IconButton
              variant="secondary"
              aria-label={routine ? 'Editar nome e descrição' : 'Renomear ficha'}
              icon={<Pencil aria-hidden="true" />}
              onClick={rename}
            />
          </Card>
          <span role="status" className="sr-only">{moveNotice}</span>
          {items.length === 0 && <p className="text-sm text-text-secondary">Adicione pelo menos um exercício à ficha.</p>}
          <ReorderableList
            items={items}
            onMove={move}
            className="p-3"
            renderRow={(item, index, handle) => <>
              <div className="flex min-w-0 items-center gap-2">
                {step === 'order' && <span className="rounded-lg bg-border px-2 py-1 text-xs font-bold">{index + 1}</span>}
                {step === 'configure' && handle}
                <IconTile accent={step === 'order'}><EquipmentIcon equipment={item.equipment} /></IconTile>
                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-text-secondary">{item.muscle} · {item.equipment}</p>
                </div>
                {step === 'order' ? handle : (
                  <IconButton
                    variant="ghost"
                    className="text-text-secondary"
                    icon={<Trash2 aria-hidden="true" />}
                    aria-label={`Remover ${item.name} da ficha`}
                    onClick={() => remove(item.id)}
                  />
                )}
              </div>
              {step === 'configure' && <RoutineExerciseFields draft={item.draft} onChange={(patch) => update(item.id, patch)} />}
            </>}
          />
          <Button
            variant="secondary"
            className="w-full border-dashed text-primary"
            icon={<Plus aria-hidden="true" />}
            onClick={addExercises}
          >
            Adicionar exercício
          </Button>
          {step === 'order' && (
            <Button
              variant="secondary"
              className="w-full"
              disabled={!items.length}
              icon={<Pencil aria-hidden="true" />}
              onClick={configure}
            >
              Configurar exercícios
            </Button>
          )}
          <div className="sticky bottom-0 z-10 mt-auto space-y-2 bg-background py-2">
            {step === 'order' && hasInvalidExercises && <p className="text-sm text-error">Revise os valores em Configurar exercícios.</p>}
            {error && <FeedbackBanner variant="error" title="Ficha não salva" description={error} />}
            <Button
              className="w-full"
              icon={<Save aria-hidden="true" />}
              disabled={!canSave}
              loading={saving}
              loadingLabel="Salvando ficha…"
              onClick={() => void save()}
            >
              {routine ? 'Salvar alterações' : 'Salvar ficha'}
            </Button>
          </div>
        </>
      )}
      <DiscardDialog
        description="Os dados desta ficha ainda não foram salvos."
        open={discardOpen}
        saving={saving}
        onKeep={keepEditing}
        onDiscard={discardChanges}
      />
    </div>
  )
}
