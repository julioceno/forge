import { Check, CircleAlert, Ellipsis, Minus, Pencil, Plus, Square } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { Stepper } from '../../../components/forge/fields/stepper'
import { Card } from '../../../components/forge/surfaces/card'
import { Panel } from '../../layout/panel'
import { SetExample } from './set-example'

export function WorkoutSets({ announce }: { announce: (message: string) => void }) {
  const [weight, setWeight] = useState(20)
  const [reps, setReps] = useState(12)
  return (
    <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
      <Panel bare title="Anatomia da série"><SetExample /></Panel>
      <Panel bare title="Controles principais">
        <div className="flex flex-wrap gap-2">
          <IconButton variant="secondary" aria-label="Pendente" icon={<Square aria-hidden="true" />} onClick={() => announce('Série pendente')} />
          <IconButton variant="primary" aria-label="Concluído" icon={<Check aria-hidden="true" />} onClick={() => announce('Série concluída')} />
          <IconButton variant="secondary" aria-label="Editar" icon={<Pencil aria-hidden="true" />} onClick={() => announce('Editar série')} />
          <IconButton variant="secondary" aria-label="Mais ações" icon={<Ellipsis aria-hidden="true" />} onClick={() => announce('Mais ações da série')} />
          <IconButton variant="secondary" aria-label="Diminuir carga de exemplo" icon={<Minus aria-hidden="true" />} disabled={weight === 0} onClick={() => setWeight(Math.max(0, weight - 2.5))} />
          <IconButton variant="secondary" className="bg-primary-muted text-primary" aria-label="Aumentar carga de exemplo" icon={<Plus aria-hidden="true" />} onClick={() => setWeight(weight + 2.5)} />
        </div>
      </Panel>
      <Panel bare title="Estados da série" className="md:col-span-2">
        <div className="space-y-3">
          <SetExample number={1} showStatus />
          <SetExample number={2} initial="editing" showStatus />
          <SetExample number={3} initial="complete" showStatus />
          <SetExample number={4} initial="error" showStatus />
        </div>
      </Panel>
      <Panel bare title="Série confortável"><SetExample /></Panel>
      <Panel bare title="Série compacta"><SetExample compact /></Panel>
      <Panel bare title="Controles de ajuste">
        <Card className="flex flex-wrap items-center gap-3 border-control-border p-2">
          <Stepper label="Carga de exemplo" value={weight} inline unit="kg" step={2.5} onChange={setWeight} />
          <Stepper label="Repetições de exemplo" value={reps} inline unit="reps" min={1} onChange={setReps} />
        </Card>
      </Panel>
      <Panel bare title="Ações textuais">
        <div className="flex flex-wrap gap-1">
          <Button variant="ghost" icon={<Check aria-hidden="true" />} onClick={() => announce('Série concluída')}>Concluído</Button>
          <Button variant="ghost" icon={<Pencil aria-hidden="true" />} onClick={() => announce('Editar série')}>Editar</Button>
          <Button variant="ghost" className="text-error" icon={<CircleAlert aria-hidden="true" />} onClick={() => announce('Erro ao salvar série')}>Erro ao salvar</Button>
        </div>
      </Panel>
    </div>
  )
}
