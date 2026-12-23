import { useState } from 'react'
import { Switch } from '../../../components/forge/selection/switch'

export function SwitchExample({ label, initial = false }: { label: string; initial?: boolean }) {
  const [checked, setChecked] = useState(initial)
  return <Switch label={label} description={checked ? 'Ativado' : 'Desativado'} checked={checked} onCheckedChange={setChecked} />
}
