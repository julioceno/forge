import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { EquipmentIcon, type Equipment } from '../../../components/forge/exercise/equipment-icon'
import { ExerciseCard } from '../../../components/forge/exercise/exercise-card'
import { ExerciseRow, type Exercise } from '../../../components/forge/exercise/exercise-row'
import { ReorderableExercises } from '../../../components/forge/exercise/reorderable-exercises'
import { RoutineCard } from '../../../components/forge/exercise/routine-card'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Card } from '../../../components/forge/surfaces/card'
import { Panel } from '../../layout/panel'

const fixtures: readonly Exercise[] = [
  { id: 'supino', name: 'Supino reto', muscle: 'Peito', equipment: 'Barra' },
  { id: 'remada', name: 'Remada baixa', muscle: 'Costas', equipment: 'Cabo' },
]
const extra: Exercise = { id: 'agachamento', name: 'Agachamento', muscle: 'Pernas', equipment: 'Peso corporal' }
const equipment: readonly Equipment[] = ['Máquina', 'Halteres', 'Barra', 'Banco', 'Cabo', 'Peso corporal']

export function Exercises({ announce }: { announce: (message: string) => void }) {
  const [items, setItems] = useState(fixtures)
  function open(exercise: Exercise) { announce(exercise.name) }
  function move(from: number, to: number) {
    const next = [...items]
    const [exercise] = next.splice(from, 1)
    next.splice(to, 0, exercise)
    setItems(next)
    announce(`${exercise.name}: posição ${to + 1}`)
  }
  const added = items.some((item) => item.id === extra.id)
  return (
    <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
      <Panel bare title="ExerciseRow"><ExerciseRow exercise={fixtures[0]} onOpen={open} /></Panel>
      <Panel bare title="ExerciseCard"><ExerciseCard exercise={fixtures[1]} sets={4} reps="10–12" /></Panel>
      <Panel bare title="RoutineCard" className="md:col-span-2">
        <RoutineCard name="Upper A" description="Peito e tríceps" exerciseCount={7} setCount={22}
          onOpen={() => announce('Ficha Upper A')} onStart={() => announce('Upper A iniciado no exemplo')} />
      </Panel>
      <Panel bare title="Ícones de equipamento" className="md:col-span-2">
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {equipment.map((item) => <li key={item}><Card className="grid h-full min-h-22 content-center justify-items-center gap-2 border-control-border px-1 text-center text-xs">
            <EquipmentIcon equipment={item} className="size-7" />{item}
          </Card></li>)}
        </ul>
      </Panel>
      <Panel bare title="Linha reordenável" description="Arraste pela alça ou use as setas de movimento." className="md:col-span-2">
        <ReorderableExercises exercises={items} onMove={move} onOpen={open} />
      </Panel>
      <Panel bare title="Ação principal" className="md:col-span-2">
        <BottomSheet title="Adicionar exercício" trigger={<Button className="w-full" icon={<Plus aria-hidden="true" />}>Adicionar exercício</Button>}>
          {(finish) => <Button className="w-full" variant="secondary" disabled={added} onClick={() => {
            setItems([...items, extra])
            announce('Agachamento adicionado ao exemplo')
            finish()
          }}>{added ? 'Agachamento já adicionado' : 'Agachamento'}</Button>}
        </BottomSheet>
      </Panel>
    </div>
  )
}
