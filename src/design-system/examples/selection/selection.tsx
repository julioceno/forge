import { Dumbbell, Grid2X2, Shirt, Weight } from 'lucide-react'
import { useState } from 'react'
import { Checkbox } from '../../../components/forge/selection/checkbox'
import { FilterChip } from '../../../components/forge/selection/filter-chip'
import { RadioChoice } from '../../../components/forge/selection/radio-choice'
import { RadioChoices } from '../../../components/forge/selection/radio-choices'
import { SegmentedControl } from '../../../components/forge/selection/segmented-control'
import { Switch } from '../../../components/forge/selection/switch'
import { Panel } from '../../layout/panel'
import { Sample } from '../../layout/sample'
import { SwitchExample } from './switch-example'

const filters = [
  { value: 'todos', label: 'Todos', icon: <Grid2X2 aria-hidden="true" /> },
  { value: 'peito', label: 'Peito', icon: <Shirt aria-hidden="true" /> },
  { value: 'costas', label: 'Costas', icon: <Shirt aria-hidden="true" /> },
  { value: 'pernas', label: 'Pernas', icon: <Weight aria-hidden="true" /> },
  { value: 'maquina', label: 'Máquina', icon: <Weight aria-hidden="true" /> },
  { value: 'halteres', label: 'Halteres', icon: <Dumbbell aria-hidden="true" /> },
] as const

const equipment = [
  { ...filters[0], icon: <Dumbbell aria-hidden="true" /> }, filters[4], filters[5],
]

export function Selection() {
  const [filter, setFilter] = useState<string>('todos')
  const [selectedPreview, setSelectedPreview] = useState(true)
  const [normalPreview, setNormalPreview] = useState(false)
  const [pressedPreview, setPressedPreview] = useState(false)
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Panel title="Checkbox">
        <div role="group" aria-label="Grupos musculares">
          <Checkbox label="Peito" />
          <Checkbox label="Costas" defaultChecked />
          <Checkbox label="Pernas" disabled unavailable />
        </div>
      </Panel>
      <Panel title="Radio">
        <RadioChoices aria-label="Equipamento" defaultValue="halteres">
          <RadioChoice value="maquina" label="Máquina" />
          <RadioChoice value="halteres" label="Halteres" />
          <RadioChoice value="outro" label="Outro" disabled unavailable />
        </RadioChoices>
      </Panel>
      <Panel title="Radio em cartão" className="sm:col-span-2">
        <RadioChoices aria-label="Exemplo de seleção em cartão" defaultValue="ready" className="grid gap-3 sm:grid-cols-2">
          <RadioChoice variant="card" value="ready" label="Biblioteca pronta" description="Exercícios comuns para começar." badge="Recomendado" icon={<Dumbbell />} />
          <RadioChoice variant="card" value="empty" label="Começar do zero" description="Cadastre seus próprios exercícios." icon={<Grid2X2 />} />
        </RadioChoices>
      </Panel>
      <Panel title="Switch" className="sm:col-span-2">
        <div className="grid gap-2 sm:grid-cols-3">
          <SwitchExample label="Timer de descanso" initial />
          <SwitchExample label="Sons do treino" />
          <Switch label="Modo offline" description="Indisponível" disabled unavailable />
        </div>
      </Panel>
      <Panel title="Segmented Control" className="sm:col-span-2">
        <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
          <SegmentedControl options={equipment} aria-label="Filtrar equipamento" defaultValue="todos" />
          <SegmentedControl options={equipment} compact aria-label="Filtrar equipamento (compacto)" defaultValue="todos" />
        </div>
      </Panel>
      <Panel title="Chips de filtro" className="sm:col-span-2">
        <div role="group" aria-label="Filtros de exercícios" className="flex flex-wrap gap-2">
          {filters.map(({ value, label, icon }) => <FilterChip key={value} selected={filter === value} icon={icon} onClick={() => setFilter(value)}>{label}</FilterChip>)}
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4 [&_button]:self-center">
          <Sample label="Normal"><FilterChip icon={filters[1].icon} selected={normalPreview} onClick={() => setNormalPreview(!normalPreview)}>Peito</FilterChip></Sample>
          <Sample label="Selecionado"><FilterChip selected={selectedPreview} showCheck onClick={() => setSelectedPreview(!selectedPreview)}>Peito</FilterChip></Sample>
          <Sample label="Pressionado"><FilterChip data-preview="pressed" selected={pressedPreview} onClick={() => setPressedPreview(!pressedPreview)}>Peito</FilterChip></Sample>
          <Sample label="Desabilitado"><FilterChip icon={filters[1].icon} disabled unavailable>Peito</FilterChip></Sample>
        </div>
      </Panel>
    </div>
  )
}
