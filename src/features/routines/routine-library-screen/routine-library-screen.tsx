import { CalendarDays, Dumbbell, Layers, Plus, Search } from 'lucide-react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { SuccessToast } from '../../../components/forge/feedback/success-toast'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { Input } from '../../../components/forge/fields/input'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { Card } from '../../../components/forge/surfaces/card'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { StartWorkoutButton } from '../../workouts/start-workout-button/start-workout-button'
import { RoutineActions } from '../routine-actions/routine-actions'
import { useRoutineLibraryScreen } from './use-routine-library-screen'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

export function RoutineLibraryScreen() {
  const {
    routines, status, retry, notice, title, query, shown, candidate, open, updateQuery,
    updateToast, confirmDelete, restoreFocus, requestDelete,
  } = useRoutineLibraryScreen()

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div>
        <h1 ref={title} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">Minhas fichas</h1>
        <p className="mt-1.5 text-sm text-text-secondary">Gerencie suas rotinas de treino.</p>
      </div>
      {notice?.kind === 'created' && <FeedbackBanner variant="success" title="Ficha criada com sucesso"
        action={{ label: 'Ver ficha', onClick: () => open(notice.id) }} />}
      {notice && notice.kind !== 'created' && <SuccessToast open title={notice.kind === 'updated' ? 'Ficha atualizada com sucesso' : 'Ficha excluída com sucesso'}
        onOpenChange={updateToast} />}
      <Input
        label="Buscar ficha"
        hideLabel
        kind="search"
        placeholder="Buscar ficha…"
        value={query}
        onChange={(event) => updateQuery(event.target.value)}
      />
      <ConfirmationDialog
        title="Excluir ficha?"
        destructive
        confirmLabel="Excluir"
        description={`A ficha “${candidate?.name ?? ''}” será removida da sua lista. Esta ação não pode ser desfeita.`}
        errorMessage="Não foi possível excluir a ficha. Tente novamente."
        onConfirm={confirmDelete}
        onCloseAutoFocus={restoreFocus}
        trigger={(showConfirmation) => {
          if (status === 'loading') return <LoadingRows label="Carregando fichas" />
          if (status === 'error') {
            return (
              <InterfaceState
                variant="error"
                title="Não foi possível carregar as fichas"
                description="Tente novamente."
                action={{ label: 'Tentar novamente', onClick: retry }}
              />
            )
          }
          if (routines.length === 0) {
            return (
              <InterfaceState
                variant="empty"
                title="Nenhuma ficha cadastrada"
                description="Use os exercícios da sua biblioteca para montar a primeira ficha."
              />
            )
          }
          if (shown.length === 0) {
            return (
              <Card className="space-y-2 text-center">
                <Search aria-hidden="true" className="mx-auto size-6 text-text-secondary" />
                <p className="font-bold">Nenhuma ficha encontrada</p>
                <p className="text-sm text-text-secondary">Tente buscar por outro nome.</p>
              </Card>
            )
          }

          return (
            <ul className="grid gap-2">
              {shown.map((routine) => (
                <li key={routine.id}>
                  <ListRow
                    title={routine.name}
                    iconAccent
                    icon={<Dumbbell aria-hidden="true" />}
                    onClick={() => open(routine.id)}
                    chevron={false}
                    secondaryAction={(
                      <>
                        <StartWorkoutButton routine={routine} compact />
                        <RoutineActions
                          name={routine.name}
                          onEdit={() => open(`${routine.id}/editar`)}
                          onDelete={(trigger) => requestDelete(routine, trigger, showConfirmation)}
                        />
                      </>
                    )}
                    description={(
                      <span className="mt-1 grid gap-1">
                        {routine.description && <span className="line-clamp-2 wrap-break-word">{routine.description}</span>}
                        <span className="flex items-center gap-1.5">
                          <Layers aria-hidden="true" size={14} />
                          {routine.exercises.length} {routine.exercises.length === 1 ? 'exercício' : 'exercícios'}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <CalendarDays aria-hidden="true" size={14} />
                          {routine.updatedAt ? 'Atualizada' : 'Criada'} em {dateFormat.format(routine.updatedAt ?? routine.createdAt)}
                        </span>
                      </span>
                    )}
                  />
                </li>
              ))}
            </ul>
          )
        }}
      />
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-auto flex justify-end py-2">
        <IconButton
          variant="primary"
          className="size-14 rounded-panel shadow-lg"
          aria-label="Criar ficha"
          icon={<Plus aria-hidden="true" />}
          onClick={() => open('nova')}
        />
      </div>
    </div>
  )
}
