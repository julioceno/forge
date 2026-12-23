import { ChartNoAxesColumnIncreasing, Dumbbell, House, Settings } from 'lucide-react'
import { useState } from 'react'
import { BottomNavigation } from '../../../components/forge/navigation/bottom-navigation'

const stats = <ChartNoAxesColumnIncreasing aria-hidden="true" />

const weight = <Dumbbell aria-hidden="true" />

const destinations = [
  { value: 'inicio', label: 'Início', icon: <House aria-hidden="true" />, href: '#inicio' },
  { value: 'treinos', label: 'Treinos', icon: weight, href: '#treinos' },
  { value: 'evolucao', label: 'Evolução', icon: stats, href: '#evolucao' },
  { value: 'ajustes', label: 'Ajustes', icon: <Settings aria-hidden="true" />, href: '#ajustes' },
]

export function NavigationExample({ compact }: { compact?: boolean }) {
  const [value, setValue] = useState('inicio')
  return <BottomNavigation items={destinations} value={value} onChange={setValue} hideLabels={compact}
    label={compact ? 'Navegação inferior sem rótulos' : 'Navegação inferior'} />
}
