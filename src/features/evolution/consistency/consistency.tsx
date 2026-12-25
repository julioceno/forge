import { useState } from 'react'
import { Link } from 'react-router'
import { ActivityHeatmap } from '../../../components/forge/analytics/activity-heatmap/activity-heatmap'
import { StreakCard } from '../../../components/forge/analytics/streak-card'
import { WeeklyGoalCard } from '../../../components/forge/analytics/weekly-goal-card'
import { Card } from '../../../components/forge/surfaces/card'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Button } from '../../../components/forge/actions/button'
import { useConsistency } from './use-consistency'

export function Consistency() {
  const state = useConsistency()
  const { period, setPeriod, target, draftGoal, setDraftGoal, saveTarget, savingGoal, goalError, periods, stats, selected, workoutsForDay } = state
  const [day, setDay] = useState('')
  return <div className="space-y-4 pb-4">
    <Link viewTransition to="/app/evolucao" className="text-sm text-primary">‹ Voltar</Link>
    <h1 className="text-xl font-bold">Constância</h1>
    <StreakCard current={stats.current} longest={stats.longest} />
    <ActivityHeatmap periods={periods} value={period} onChange={setPeriod} onOpenWorkouts={(entry) => setDay(entry.date)} />
    {day && <Card className="space-y-2 border-0">
      <h2 className="text-sm font-semibold">Treinos da data selecionada</h2>
      {workoutsForDay(day).map((record) => <Link viewTransition key={record.id} to={`/app/historico/${record.id}`} className="block min-h-11 text-sm text-primary">{record.name || 'Treino'} ›</Link>)}
    </Card>}
    <BottomSheet title="Meta semanal" trigger={<button type="button" className="block w-full text-left"><WeeklyGoalCard completed={stats.thisWeek} target={target} /></button>}>
      {(finish) => <div className="space-y-3">
        <label className="block text-sm">Treinos por semana
          <input type="number" min="1" max="7" value={draftGoal} onChange={(event) => setDraftGoal(event.target.value)}
            className="mt-1 block min-h-12 w-full rounded-control bg-surface-elevated px-3" />
        </label>
        {goalError && <p role="alert" className="text-sm text-error">{goalError}</p>}
        <Button loading={savingGoal} onClick={() => {
          const next = Number(draftGoal)
          if (Number.isInteger(next) && next >= 1 && next <= 7) void saveTarget(next).then((saved) => { if (saved) finish() })
        }}>Salvar meta</Button>
        {target && <Button variant="secondary" disabled={savingGoal} onClick={() => { void saveTarget().then((saved) => { if (saved) finish() }) }}>Remover meta</Button>}
      </div>}
    </BottomSheet>
    <Card className="grid grid-cols-2 gap-2 border-0 text-sm">
      <div><span className="text-xs text-text-secondary">Dias treinados</span><p className="font-bold">{selected.trainedDays}</p></div>
      <div><span className="text-xs text-text-secondary">Média semanal</span><p className="font-bold">{stats.average.toFixed(1).replace('.', ',')}</p></div>
    </Card>
  </div>
}
