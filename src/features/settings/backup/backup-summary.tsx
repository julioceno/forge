import { CalendarDays, Dumbbell, FileCheck, Layers, Scale, Target, TriangleAlert } from 'lucide-react'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import type { ForgeBackup } from './backup-schema'

export function BackupSummary({ filename, data }: { filename: string; data: ForgeBackup }) {
  const rows = [
    { title: 'Exercícios', count: data.exercises.length, icon: Dumbbell },
    { title: 'Fichas', count: data.routines.length, icon: Layers },
    { title: 'Treinos', count: data.history.length, icon: CalendarDays },
    { title: 'Registros de peso', count: data.bodyWeights.length, icon: Scale },
    { title: 'Meta semanal', count: data.weeklyGoal === null ? 'Não definida' : data.weeklyGoal + ' treinos', icon: Target },
  ]
  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-3 border-control-border">
        <IconTile accent><FileCheck aria-hidden="true" /></IconTile>
        <div className="min-w-0 flex-1">
          <p className="wrap-anywhere text-sm font-bold">{filename}</p>
          <p className="mt-1 text-xs text-text-secondary">Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}</p>
          <p className="mt-2 inline-flex rounded-full bg-primary-muted px-2 py-1 text-xs font-bold text-primary">Arquivo válido</p>
        </div>
      </Card>
      <div aria-label="Dados encontrados" className="grid gap-2">
        {rows.map(({ title, count, icon: Icon }) => <ListRow key={title} title={title} icon={<Icon aria-hidden="true" />} compactIcon
          chevron={false} trailing={<strong className="text-sm">{count}</strong>} />)}
      </div>
      <p className="flex items-start gap-2 text-sm text-warning"><TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        A restauração substitui os dados deste dispositivo.
      </p>
    </div>
  )
}
