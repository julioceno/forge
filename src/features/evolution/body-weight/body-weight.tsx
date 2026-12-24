import { Link } from 'react-router'
import { Button } from '../../../components/forge/actions/button'
import { ChartCard } from '../../../components/forge/analytics/chart-card'
import { ProgressLineChart } from '../../../components/forge/analytics/progress-line-chart'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { AnalyticsEmptyState } from '../../../components/forge/analytics/analytics-empty-state'
import { localDay } from '../model/analytics'
import { useBodyWeight } from './use-body-weight'

const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const dateLabel = (date: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date))

export function BodyWeightScreen() {
  const { items, error, busy, save, remove } = useBodyWeight()
  const first = items[0]
  const last = items.at(-1)
  return <div className="space-y-4 pb-4">
    <Link viewTransition to="/app/evolucao" className="text-sm text-primary">‹ Voltar</Link>
    <h1 className="text-xl font-bold">Peso corporal</h1>
    {last ? <ChartCard title="Último registro" value={format.format(last.kg)} unit="kg"
      description={`${last.kg - first.kg >= 0 ? '+' : ''}${format.format(last.kg - first.kg)} kg desde o primeiro registro`}>
      <ProgressLineChart data={items.map((item) => ({ label: dateLabel(item.date), value: item.kg }))}
        label="Peso corporal" unit="kg" />
    </ChartCard> : <AnalyticsEmptyState title="Registre seu peso" description="Acompanhe suas medições ao longo do tempo." />}
    <BottomSheet title="Registrar peso"
      trigger={<Button className="w-full">Registrar peso</Button>}>
      {(finish) => <form className="space-y-3" onSubmit={async (event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        if (await save(String(data.get('date')), String(data.get('kg')))) finish()
      }}>
        <label className="block text-sm">Data
          <input name="date" type="date" required defaultValue={localDay(Date.now())}
            className="mt-1 min-h-12 w-full rounded-control bg-surface-elevated px-3" />
        </label>
        <label className="block text-sm">Peso em kg
          <input name="kg" inputMode="decimal" required defaultValue={''}
            className="mt-1 min-h-12 w-full rounded-control bg-surface-elevated px-3" />
        </label>
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        <Button type="submit" disabled={busy}>Salvar medição</Button>
      </form>}
    </BottomSheet>
    {items.length > 0 && <section className="space-y-2">
      <h2 className="text-sm font-semibold">Histórico de medições</h2>
      {items.toReversed().map((item) => <div key={item.id} className="flex items-center justify-between gap-2 rounded-control bg-surface p-3 text-sm">
        <span>{dateLabel(item.date)}</span><strong>{format.format(item.kg)} kg</strong>
        <BottomSheet title="Editar peso" trigger={<button type="button" className="min-h-11 text-primary">Editar</button>}>
          {(finish) => <form className="space-y-3" onSubmit={async (event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            if (await save(String(data.get('date')), String(data.get('kg')), item.id)) finish()
          }}>
            <label className="block text-sm">Data<input name="date" type="date" required defaultValue={item.date}
              className="mt-1 min-h-12 w-full rounded-control bg-surface-elevated px-3" /></label>
            <label className="block text-sm">Peso em kg<input name="kg" inputMode="decimal" required defaultValue={String(item.kg).replace('.', ',')}
              className="mt-1 min-h-12 w-full rounded-control bg-surface-elevated px-3" /></label>
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
            <Button type="submit" disabled={busy}>Salvar medição</Button>
          </form>}
        </BottomSheet>
        <button type="button" onClick={() => void remove(item.id)} className="min-h-11 text-error">Excluir</button>
      </div>)}
    </section>}
  </div>
}
