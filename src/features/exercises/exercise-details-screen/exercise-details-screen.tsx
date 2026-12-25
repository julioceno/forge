import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { ChevronLeft, Pencil } from 'lucide-react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'

import { useExerciseDetailsScreen } from './use-exercise-details-screen'

export function ExerciseDetailsScreen() {
  const { exercise, status, retry, back, edit, editedId, dismissEdited, deleteError, deleteExercise } = useExerciseDetailsScreen()
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <IconButton variant="ghost" className="-ml-2 text-text-primary" icon={<ChevronLeft aria-hidden="true" />} aria-label="Voltar à biblioteca" onClick={back} />
        <h1 className="min-w-0 wrap-break-word text-2xl font-bold tracking-tight">{exercise?.name ?? 'Exercício'}</h1>
        {exercise && status === 'ready' && <IconButton variant="secondary" className="ml-auto" aria-label="Editar exercício"
          icon={<Pencil aria-hidden="true" />} onClick={edit} />}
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
      {exercise && <ConfirmationDialog
        title="Excluir exercício?" description="O exercício será removido da biblioteca."
        destructive confirmLabel="Excluir" errorMessage={deleteError || 'Não foi possível excluir o exercício.'}
        trigger={<Button variant="destructive">Excluir exercício</Button>}
        onConfirm={deleteExercise} />}
    </div>
  )
}
