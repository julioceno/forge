import { useLocation } from 'react-router'
import { Plus, Search } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { Card } from '../../../components/forge/surfaces/card'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { ExerciseSearch } from '../exercise-search/exercise-search'
import { useExerciseLibraryScreen } from './use-exercise-library-screen'

export function ExerciseLibraryScreen() {
  const location = useLocation()
  const {
    exercises, status, retry, savedId, dismissSaved, query, group, shown, filter,
    openExercise, clearFilters,
  } = useExerciseLibraryScreen()

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Exercícios</h1>
        <p className="mt-1.5 text-sm text-text-secondary">Biblioteca de exercícios da Forge.</p>
      </div>
      {location.state?.exerciseDeleted && <FeedbackBanner variant="success" title="Exercício excluído com sucesso" />}
      {savedId && <FeedbackBanner variant="success" title="Exercício salvo com sucesso" onClose={dismissSaved} />}
      <ExerciseSearch
        query={query}
        group={group}
        onQuery={(value) => filter('q', value)}
        onGroup={(value) => filter('grupo', value)}
      />
      <section aria-labelledby="exercises-title" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <h2 id="exercises-title" className="text-lg font-bold">Exercícios cadastrados</h2>
          {status === 'ready' && <output className="text-sm text-text-secondary">{shown.length} {shown.length === 1 ? 'exercício' : 'exercícios'}</output>}
        </div>
        {status === 'loading' ? <LoadingRows label="Carregando exercícios" />
          : status === 'error' ? <InterfaceState variant="error" title="Não foi possível abrir a biblioteca" description="Tente carregar os exercícios novamente."
            action={{ label: 'Tentar novamente', onClick: retry }} />
          : exercises.length === 0 ? <InterfaceState variant="empty" title="Nenhum exercício cadastrado" description="Adicione seu primeiro exercício para começar." />
          : shown.length === 0 ? <Card className="space-y-2 text-center">
            <Search className="mx-auto size-7 text-text-secondary" aria-hidden="true" />
            <p className="font-bold">Nenhum exercício encontrado</p>
            <p className="text-sm text-text-secondary">Tente outra busca ou limpe os filtros.</p>
            <Button variant="ghost" onClick={clearFilters}>Limpar filtros</Button>
          </Card>
          : <ul className="grid gap-2">
            {shown.map((exercise) => <li key={exercise.id}>
              <ListRow
                title={exercise.name}
                description={`${exercise.muscle} · ${exercise.equipment}`}
                icon={<EquipmentIcon equipment={exercise.equipment} />}
                onClick={() => openExercise(exercise.id)}
              />
            </li>)}
          </ul>}
      </section>
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-auto bg-background py-2">
        <Button className="w-full" icon={<Plus aria-hidden="true" />} onClick={() => openExercise('novo')}>Adicionar novo exercício</Button>
      </div>
    </div>
  )
}
