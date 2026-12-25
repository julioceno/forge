import { Button } from '../../../components/forge/actions/button'
import { ChevronLeft, Ellipsis, Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'

import { useExerciseDetailsScreen } from './use-exercise-details-screen'

export function ExerciseDetailsScreen() {
  const {
    exercise, status, retry, back, editedId, dismissEdited, deleteError, confirmDeleteExercise, deleting, showActions,
    requestEdit, requestDelete, actionsSheet, deleteSheet, actionsTrigger, restoreActionFocus, canDismissDelete,
  } = useExerciseDetailsScreen()
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <IconButton variant="ghost" className="-ml-2 text-text-primary" icon={<ChevronLeft aria-hidden="true" />} aria-label="Voltar à biblioteca" onClick={back} />
        <h1 className="min-w-0 wrap-break-word text-2xl font-bold tracking-tight">{exercise?.name ?? 'Exercício'}</h1>
        <BottomSheet
          ref={actionsSheet}
          title="Ações do exercício"
          trigger={<IconButton ref={actionsTrigger} variant="secondary" className={showActions ? 'ml-auto' : 'hidden'}
            aria-label="Ações do exercício" icon={<Ellipsis aria-hidden="true" />} disabled={!showActions} />}
        >
          {(finish) => (
            <div className="space-y-2">
              <ListRow title="Editar exercício" icon={<Pencil aria-hidden="true" />} chevron={false}
                onClick={requestEdit} />
              <ListRow title="Excluir exercício" icon={<Trash2 aria-hidden="true" className="text-error" />} chevron={false}
                className="text-error" onClick={requestDelete} />
              <Button variant="secondary" className="w-full" onClick={finish}>Cancelar</Button>
            </div>
          )}
        </BottomSheet>
        <BottomSheet
          ref={deleteSheet}
          title="Excluir exercício?"
          description="Este exercício será removido da biblioteca. Seus treinos anteriores serão preservados."
          confirmDismiss={canDismissDelete}
          onCloseAutoFocus={restoreActionFocus}
        >
          {(finish) => (
            <div className="space-y-3">
              <IconTile className="mx-auto size-16 bg-danger-surface text-error [&_svg]:size-9">
                <Trash2 aria-hidden="true" />
              </IconTile>
              {deleteError && <p role="alert" className="text-center text-sm text-error">{deleteError}</p>}
              <Button variant="destructive" className="w-full" loading={deleting} loadingLabel="Excluindo…"
                onClick={confirmDeleteExercise}>Excluir exercício</Button>
              <Button variant="secondary" className="w-full" disabled={deleting} onClick={finish}>Cancelar</Button>
            </div>
          )}
        </BottomSheet>
      </div>
      {exercise && editedId === exercise.id && <FeedbackBanner variant="success" title="Exercício atualizado com sucesso" onClose={dismissEdited} />}
      {exercise ? <Card className="flex items-start gap-3">
        <IconTile accent><EquipmentIcon equipment={exercise.equipment} /></IconTile>
        <dl className="grid grid-cols-2 gap-4">
          <div><dt className="text-sm text-text-secondary">Grupo muscular</dt><dd className="font-semibold">{exercise.muscle}</dd></div>
          <div><dt className="text-sm text-text-secondary">Equipamento</dt><dd className="font-semibold">{exercise.equipment}</dd></div>
        </dl>
      </Card> : status === 'loading' ? <LoadingRows label="Carregando exercício" />
        : status === 'error' ? <InterfaceState variant="error" title="Não foi possível carregar o exercício"
          description="Tente novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
          : <InterfaceState variant="empty" title="Exercício não encontrado" description="Consulte os exercícios disponíveis na biblioteca."
            action={{ label: 'Voltar à biblioteca', onClick: back }} />}
    </div>
  )
}
