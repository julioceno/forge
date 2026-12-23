import { Accessibility, Armchair, Cable, Dumbbell, PanelsTopLeft } from 'lucide-react'

const equipmentIcons = {
  'Máquina': PanelsTopLeft,
  'Halteres': Dumbbell,
  'Barra': Dumbbell,
  'Banco': Armchair,
  'Cabo': Cable,
  'Peso corporal': Accessibility,
}

export type Equipment = keyof typeof equipmentIcons

export function EquipmentIcon({ equipment, className }: { equipment: Equipment; className?: string }) {
  const Icon = equipmentIcons[equipment]
  return <Icon aria-hidden="true" className={equipment === 'Barra' ? `${className ?? ''} scale-x-125` : className} />
}
