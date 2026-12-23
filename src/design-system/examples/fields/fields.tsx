import { useState } from 'react'
import { Input } from '../../../components/forge/fields/input'
import { Stepper } from '../../../components/forge/fields/stepper'
import { Textarea } from '../../../components/forge/fields/textarea'
import { Example } from '../../layout/example'
import { Panel } from '../../layout/panel'
import { FieldStates } from './field-states'
import { NumericExample } from './numeric-example'

export function Fields() {
  const [weight, setWeight] = useState(80)
  const [reps, setReps] = useState(12)
  return (
    <div className="grid gap-3">
      <Panel title="Campo de texto">
        <FieldStates render={(state, props) => <Input {...props} label="Nome" placeholder="Ex.: Supino reto"
          defaultValue={state === 'Vazio' ? '' : state === 'Erro' ? '@#$%' : 'Supino reto'}
          error={state === 'Erro' ? 'Informe um valor válido.' : undefined} />} />
      </Panel>
      <Panel title="Campo de busca">
        <FieldStates render={(state, props) => <Input {...props} label="Buscar exercício" hideLabel kind="search" placeholder="Buscar exercício"
          defaultValue={state === 'Vazio' || state === 'Desabilitado' ? '' : state === 'Erro' ? '???' : 'Agachamento'}
          error={state === 'Erro' ? 'Não foi possível buscar.' : undefined} />} />
      </Panel>
      <Panel title="Textarea">
        <FieldStates render={(state, props) => <Textarea {...props} label="Observações" placeholder="Ex.: Ajustar carga na próxima série."
          defaultValue={state === 'Vazio' ? '' : state === 'Erro' ? '!!!' : 'Aumentar a carga na próxima semana.'}
          error={state === 'Erro' ? 'Informe um valor válido.' : undefined} />} />
      </Panel>
      <div className="grid gap-3 xl:grid-cols-[2fr_1fr]">
        <Panel title="Campos numéricos">
          <Example label="Carga (kg)">
            <FieldStates render={(state, props) => <NumericExample label="Carga (kg)" unit="kg" example="80" invalid="-10" state={state} disabled={props.disabled} preview={props['data-preview']} />} />
          </Example>
          <Example label="Repetições">
            <FieldStates render={(state, props) => <NumericExample label="Repetições" unit="reps" example="12" invalid="0" integer state={state} disabled={props.disabled} preview={props['data-preview']} />} />
          </Example>
        </Panel>
        <Panel title="Controles + / −">
          <Stepper label="Carga (kg)" value={weight} unit="kg" step={2.5} onChange={setWeight} />
          <Stepper label="Repetições" value={reps} unit="reps" min={1} onChange={setReps} />
        </Panel>
      </div>
    </div>
  )
}
