import { ShieldCheck } from 'lucide-react'
import { ListRow } from '../../components/forge/surfaces/list-row'

export function SettingsScreen() {
  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ajustes</h1>
        <p className="mt-1 text-sm text-text-secondary">Gerencie seus dados locais.</p>
      </div>
      <ListRow title="Backup dos dados" description="Exportar ou restaurar seus treinos"
        icon={<ShieldCheck aria-hidden="true" />} iconAccent href="/app/ajustes/backup" />
    </div>
  )
}
