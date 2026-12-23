import { ArrowUp, CalendarDays, CalendarCheck, ChartNoAxesColumnIncreasing, Clock, Dumbbell, Flame, Layers, Play } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/forge/actions/button'
import { IconButton } from '../../components/forge/actions/icon-button'
import { DividedList } from '../../components/forge/surfaces/divided-list'
import { HighlightCard } from '../../components/forge/surfaces/highlight-card'
import { ListRow } from '../../components/forge/surfaces/list-row'
import { MetricCard } from '../../components/forge/surfaces/metric-card'
import { Example } from '../layout/example'
import { Panel } from '../layout/panel'

const stats = <ChartNoAxesColumnIncreasing aria-hidden="true" />

const weight = <Dumbbell aria-hidden="true" />

const play = <Play aria-hidden="true" fill="currentColor" />

export function Surfaces({ announce }: { announce: (message: string) => void }) {
  const [equipment, setEquipment] = useState('Máquina')
  return (
    <div className="grid items-start gap-3 md:grid-cols-2">
      <Panel title="Cards">
        <Example label="Card simples">
          <MetricCard horizontal icon={weight} label="Treinos no mês" value="8"
            detail={<><span className="inline-flex items-center gap-1 font-bold text-primary"><ArrowUp aria-hidden="true" size={14} />+33%</span> vs. mês anterior</>} />
        </Example>
        <Example label="Card com ação">
          <ListRow title="Minhas fichas" description="Gerencie suas rotinas de treino" icon={<Layers aria-hidden="true" />} onClick={() => announce('Minhas fichas')} />
        </Example>
        <Example label="Card de destaque">
          <HighlightCard icon={<CalendarCheck aria-hidden="true" />} label="Treino de hoje" title="Upper A"
            detail={<span className="flex flex-wrap items-center gap-2"><Clock aria-hidden="true" size={16} /> ~ 55 min <span aria-hidden="true">·</span><Dumbbell aria-hidden="true" size={16} /> 7 exercícios</span>}
            action={<Button className="w-full" icon={play} onClick={() => announce('Iniciar treino')}>Iniciar treino</Button>} />
        </Example>
        <Example label="Cards de métrica">
          <div className="grid grid-cols-2 gap-2">
            <MetricCard icon={<Flame aria-hidden="true" />} label="Sequência atual" value="3 dias" detail="Melhor: 7 dias" />
            <MetricCard icon={stats} label="Evolução" value="+12%" positive detail="vs. mês anterior" />
          </div>
        </Example>
      </Panel>
      <Panel title="Listas (ListRow)">
        <Example label="Item simples">
          <ListRow title="Exercícios" description="Gerencie seus exercícios" icon={weight} onClick={() => announce('Exercícios')} />
        </Example>
        <Example label="Item com ação secundária">
          <ListRow title="Treino A" description="Peito e tríceps" icon={<CalendarDays aria-hidden="true" />} onClick={() => announce('Treino A')}
            secondaryAction={<IconButton className="border-transparent bg-primary-muted text-primary" variant="secondary" icon={play} aria-label="Reproduzir Treino A" onClick={() => announce('Reproduzir Treino A')} />} />
        </Example>
        <Example label="Item selecionável">
          <div role="group" aria-label="Equipamento no exemplo de lista" className="grid gap-2">
            {['Máquina', 'Halteres'].map((item) => <ListRow key={item} title={item} selected={equipment === item} onClick={() => setEquipment(item)} />)}
          </div>
        </Example>
        <Example label="Item com informação adicional">
          <ListRow title="Supino reto" description="Peito · Barra" icon={weight} onClick={() => announce('Supino reto')} />
        </Example>
        <Example label="Divisores">
          <DividedList>{['Treino A', 'Treino B', 'Treino C'].map((item) => (
            <li key={item}><ListRow title={item} icon={weight} inset onClick={() => announce(item)} /></li>
          ))}</DividedList>
        </Example>
      </Panel>
    </div>
  )
}
