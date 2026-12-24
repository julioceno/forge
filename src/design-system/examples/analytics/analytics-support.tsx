import { ChartNoAxesCombined, Dumbbell, Trophy, Weight } from 'lucide-react'
import { AnalyticsEmptyState } from '../../../components/forge/analytics/analytics-empty-state'
import { AnalyticsNavigationRow } from '../../../components/forge/analytics/analytics-navigation-row'
import { ChartCard } from '../../../components/forge/analytics/chart-card'
import { Example } from '../../layout/example'
import { Panel } from '../../layout/panel'

const rows = [
  { title: 'Desempenho detalhado', description: 'Volume, séries e frequência', Icon: ChartNoAxesCombined },
  { title: 'Recordes pessoais', description: '5 novas marcas neste mês', Icon: Trophy },
  { title: 'Distribuição muscular', description: 'Conheça seu volume por músculo', Icon: Dumbbell },
  { title: 'Peso corporal', description: 'Último registro: 78,4 kg', Icon: Weight },
]

export function AnalyticsSupport({ announce }: { announce: (message: string) => void }) {
  return (
    <Panel title="Grupo D — Componentes auxiliares" bare>
      <Example label="D01 — AnalyticsNavigationRow">
        {rows.map(({ title, description, Icon }) => (
          <AnalyticsNavigationRow key={title} title={title} description={description} icon={<Icon aria-hidden="true" />}
            onClick={() => announce(title)} />
        ))}
      </Example>
      <Example label="D02 — AnalyticsEmptyState">
        <ChartCard title="Progressão de carga">
          <AnalyticsEmptyState title="Sua evolução começa aqui"
            description="Registre seus treinos para acompanhar sua progressão de carga ao longo do tempo." />
        </ChartCard>
      </Example>
    </Panel>
  )
}
