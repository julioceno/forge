import { ChartNoAxesColumnIncreasing, Check, Dumbbell, Ellipsis, List, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { AppHeader } from '../../../components/forge/navigation/app-header'
import { ContentTabs } from '../../../components/forge/navigation/content-tabs'
import { StepIndicator } from '../../../components/forge/navigation/step-indicator'
import { Panel } from '../../layout/panel'
import { NavigationExample } from './navigation-example'

const stats = <ChartNoAxesColumnIncreasing aria-hidden="true" />

const weight = <Dumbbell aria-hidden="true" />

const trash = <Trash2 aria-hidden="true" />

const search = <Search aria-hidden="true" />

const plus = <Plus aria-hidden="true" />

const edit = <Pencil aria-hidden="true" />

const more = <Ellipsis aria-hidden="true" />

const headerActions = [
  { label: 'Buscar', icon: search }, { label: 'Adicionar', icon: plus },
  { label: 'Editar', icon: edit }, { label: 'Excluir', icon: trash },
  { label: 'Mais opções', icon: more }, { label: 'Evolução', icon: stats },
]

function demoTabs(labels: readonly string[], icons?: ReactNode[]) {
  return labels.map((label, index) => ({ value: label, label, icon: icons?.[index], content: label }))
}

export function Navigation({ announce }: { announce: (message: string) => void }) {
  function action(label: string, icon: ReactNode, primary = false) {
    return <IconButton aria-label={label} icon={icon} variant={primary ? 'primary' : 'secondary'} onClick={() => {
      if (label !== 'Excluir' || window.confirm('Confirmar esta ação de demonstração?')) announce(label)
    }} />
  }
  const back = () => announce('Voltar')
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Panel title="Header (App)"><AppHeader variant="app" actions={action('Evolução', stats)} /></Panel>
      <Panel title="Header de detalhe"><AppHeader title="Treino A" onBack={back} actions={action('Mais opções', more)} /></Panel>
      <Panel title="Variações de header">
        <div className="grid gap-2">
          <AppHeader variant="leading" title="Exercícios" onBack={back} actions={<>{action('Buscar', search)}{action('Adicionar', plus)}</>} />
          <AppHeader variant="leading" title="Editar ficha" onBack={back} actions={<>{action('Excluir', trash)}{action('Confirmar', <Check aria-hidden="true" />, true)}</>} />
        </div>
      </Panel>
      <Panel title="Ações comuns"><div className="flex flex-wrap gap-2">
        {headerActions.map(({ label, icon }) => <div key={label}>{action(label, icon)}</div>)}
      </div></Panel>
      <Panel title="Bottom Navigation flutuante"><NavigationExample /></Panel>
      <Panel title="Bottom Navigation sem rótulos"><NavigationExample compact /></Panel>
      <Panel title="Tabs de conteúdo">
        <ContentTabs label="Seções do treino" defaultValue="Visão geral" tabs={demoTabs(['Visão geral', 'Exercícios', 'Séries', 'Histórico'])} />
      </Panel>
      <Panel title="Indicador de etapas">
        <div className="grid gap-4 py-2">
          {[1, 2, 3].map((step) => <StepIndicator key={step} step={step} total={3} />)}
        </div>
      </Panel>
      <Panel title="Variações de tabs">
        <ContentTabs label="Período" variant="pill" defaultValue="Hoje" tabs={demoTabs(['Hoje', 'Semana', 'Mês', 'Tudo'])} />
        <ContentTabs label="Dados do treino" variant="icons" defaultValue="Treino" tabs={demoTabs(['Treino', 'Detalhes', 'Evolução'], [weight, <List aria-hidden="true" />, stats])} />
      </Panel>
    </div>
  )
}
