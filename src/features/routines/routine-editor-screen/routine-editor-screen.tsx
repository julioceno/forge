import { ArrowRight, ChevronLeft, Dumbbell, Layers, Pencil, Plus, Save } from 'lucide-react'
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
import { RoutineExerciseCard } from '../routine-exercise-card/routine-exercise-card'
import { RoutinePicker } from '../routine-picker/routine-picker'
import type { Routine } from '../routine-schema'
import { useRoutineEditor } from './use-routine-editor'

export function RoutineEditorScreen({ routine }: { routine?: Routine }) {
  const {
    step, compact, title, descriptionHint, titleRef, screenRef, name, description, items, existing,
    moveNotice, saving, error, canContinue, canSave, hasInvalidExercises, discardOpen,
    keepEditing, discardChanges, back, continueFromName, setName, setDescription, add,
    rename, move, remove, update, addExercises, configure, save,
  } = useRoutineEditor(routine)

  return (
    <div ref={screenRef} className={`flex min-h-full flex-1 flex-col gap-5 ${compact ? 'pb-[calc(10rem+env(safe-area-inset-bottom))]' : 'pb-2'}`}>
      <div className={compact ? 'flex items-center gap-2' : undefined}>
        <IconButton
          variant={compact ? 'ghost' : 'secondary'}
          aria-label="Voltar"
          icon={<ChevronLeft aria-hidden="true" />}
          onClick={back}
        />
        <div className={step === 'name' ? 'mt-4 text-center' : compact ? 'min-w-0' : 'mt-3'}>
          {step === 'name' && <IconTile accent className="mx-auto mb-3 size-16 [&_svg]:size-8"><Layers aria-hidden="true" /></IconTile>}
          <h1 ref={titleRef} tabIndex={-1} className={compact ? 'text-xl font-bold tracking-tight outline-none sm:text-2xl' : 'text-2xl font-bold tracking-tight outline-none sm:text-3xl'}>{title}</h1>
          {!compact && <p className="mx-auto mt-1 max-w-sm text-sm text-text-secondary">{descriptionHint}</p>}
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
          <h2 id="routine-exercises-title" tabIndex={-1} className="text-xl font-bold outline-none">Exercícios</h2>
          <ReorderableList
            items={items}
            onMove={move}
            className={compact ? 'p-0' : 'p-3'}
            renderRow={(item, index, handle) => compact ? (
              <RoutineExerciseCard exercise={item} value={item.draft} handle={handle} onChange={update} onRemove={remove} />
            ) : (
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded-lg bg-border px-2 py-1 text-xs font-bold">{index + 1}</span>
                <IconTile accent><EquipmentIcon equipment={item.equipment} /></IconTile>
                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-text-secondary">{item.muscle} · {item.equipment}</p>
                </div>
                {handle}
              </div>
            )}
          />
          {!compact && <Button variant="secondary" className="w-full border-dashed text-primary"
            icon={<Plus aria-hidden="true" />} onClick={addExercises}>Adicionar exercício</Button>}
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
          <div data-forge-fixed-footer={compact || undefined}
            className={compact ? 'fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]' : 'sticky bottom-0 z-10 mt-auto bg-background py-2'}>
            <div className="mx-auto grid w-full max-w-xl gap-3">
              {compact && <Button variant="secondary" className="w-full border-dashed text-primary"
                icon={<Plus aria-hidden="true" />} onClick={addExercises}>Adicionar exercício</Button>}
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
