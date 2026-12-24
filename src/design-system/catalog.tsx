import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import logo from '../assets/brand/forge-logo-horizontal.svg'
import { Section } from './layout/catalog-section'
import { Buttons } from './examples/buttons/buttons'
import { Fields } from './examples/fields/fields'
import { Selection } from './examples/selection/selection'
import { Navigation } from './examples/navigation/navigation'
import { Surfaces } from './examples/surfaces'
import { Sheets } from './examples/sheets/sheets'
import { Feedback } from './examples/feedback/feedback'
import { Exercises } from './examples/exercise/exercises'
import { WorkoutSets } from './examples/workout/workout-sets'
import { Timers } from './examples/timers/timers'
import { Progress } from './examples/progress/progress'
import { AnalyticsIndicators } from './examples/analytics/analytics-indicators'
import { AnalyticsCharts } from './examples/analytics/analytics-charts/analytics-charts'
import { AnalyticsConsistency } from './examples/analytics/analytics-consistency/analytics-consistency'
import { AnalyticsSupport } from './examples/analytics/analytics-support'
import { InterfaceStates } from './examples/interface/interface-states'

const colors = [
  'background', 'surface', 'surface-elevated', 'border', 'primary', 'primary-pressed', 'primary-muted', 'forest-dark',
  'text-primary', 'text-secondary', 'text-muted', 'text-on-primary', 'error', 'warning', 'success',
]

const groups = [
  ['botoes', 'Botões', 'Componentes de ação e suas variações'],
  ['inputs', 'Inputs', 'Campos de entrada e controles numéricos'],
  ['selecao', 'Seleção', 'Componentes de escolha, filtro e controle'],
  ['navegacao', 'Navegação', 'Headers, barra de navegação e tabs'],
  ['cards-listas', 'Cards e listas', 'Superfícies, listas e itens acionáveis'],
  ['bottom-sheets', 'Bottom Sheets', 'Superfícies modais para ações, seleções e formulários'],
  ['dialogs-avisos', 'Dialogs e avisos', 'Confirmações, alertas e mensagens de estado'],
  ['exercicios-fichas', 'Exercícios e fichas', 'Linhas, cards e elementos para exercícios e rotinas'],
  ['series', 'Séries de treino', 'Controles, densidades e estados das séries de exercícios'],
  ['cronometros', 'Cronômetros', 'Timers de treino, descanso e ajustes de tempo'],
  ['graficos', 'Gráficos e evolução', 'Métricas, gráficos e acompanhamento'],
  ['estados-interface', 'Estados de interface', 'Vazio, carregamento, erro, offline e atualização'],
] as const

export default function Catalog() {
  const [notice, setNotice] = useState<{ message: string }>()
  const announce = (message: string) => setNotice({ message })

  useEffect(() => {
    const fragment = window.location.hash.slice(1)
    if (groups.some(([id]) => id === fragment)) document.getElementById(fragment)?.scrollIntoView()
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(undefined), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  return (
    <div className="fixed inset-0 flex flex-col overflow-clip bg-background">
      <a href="#catalog-content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:px-4 focus:py-3">Ir para os componentes</a>
      <header className="z-10 shrink-0 border-b border-border bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 px-4 pt-3 sm:px-6">
            <img src={logo} alt="Forge" draggable={false} className="tap-control w-24 shrink-0 sm:w-28" />
            <h1 className="border-l border-control-border pl-3 text-lg font-bold sm:text-xl">Design system</h1>
          </div>
          <nav aria-label="Grupos do catálogo" className="tap-control flex overflow-x-auto overscroll-x-contain [scrollbar-width:thin] px-3 py-1 sm:px-5">
            {groups.map(([id, label]) => <a key={id} href={`#${id}`} className="flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-medium text-text-secondary hover:text-text-primary active:bg-primary-muted focus-visible:-outline-offset-2">{label}</a>)}
          </nav>
        </div>
      </header>
      <main id="catalog-content" tabIndex={-1} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain outline-none [scrollbar-width:thin]">
        <div className="mx-auto max-w-6xl space-y-10 px-3 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8">
          <Section group={groups[0]}><Buttons announce={announce} /></Section>
          <Section group={groups[1]}><Fields /></Section>
          <Section group={groups[2]}><Selection /></Section>
          <Section group={groups[3]}><Navigation announce={announce} /></Section>
          <Section group={groups[4]}><Surfaces announce={announce} /></Section>
          <Section group={groups[5]}><Sheets announce={announce} /></Section>
          <Section group={groups[6]}><Feedback /></Section>
          <Section group={groups[7]}><Exercises announce={announce} /></Section>
          <Section group={groups[8]}><WorkoutSets announce={announce} /></Section>
          <Section group={groups[9]}><Timers announce={announce} /></Section>
          <Section group={groups[10]}>
            <AnalyticsIndicators announce={announce} />
            <AnalyticsCharts />
            <AnalyticsConsistency announce={announce} />
            <AnalyticsSupport announce={announce} />
            <Progress />
          </Section>
          <Section group={groups[11]}><InterfaceStates announce={announce} /></Section>
          <Link to="/design-system/inicio" className="tap-control inline-flex min-h-12 items-center rounded-control border border-control-border bg-surface px-4 text-sm font-semibold">
            Prévia da tela inicial
          </Link>
          <details className="rounded-panel border border-border bg-surface px-4">
            <summary className="tap-control min-h-12 cursor-pointer py-3 text-sm font-semibold">Paleta de cores</summary>
            <ul className="grid grid-cols-2 gap-2 pb-4 sm:grid-cols-4">
              {colors.map((color) => <li key={color} className="flex items-center gap-2 text-xs text-text-secondary">
                <span aria-hidden="true" className="size-6 shrink-0 rounded-md border border-control-border" style={{ backgroundColor: `var(--color-${color})` }} />
                {color}
              </li>)}
            </ul>
          </details>
        </div>
      </main>
      <div role="status" data-cy="catalog-notice" className={notice ? 'pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto w-fit max-w-[calc(100%_-_2rem)] rounded-full border border-control-border bg-surface-elevated px-4 py-2 text-center text-sm text-text-primary shadow-lg' : 'sr-only'}>
        {notice?.message}
      </div>
    </div>
  )
}
