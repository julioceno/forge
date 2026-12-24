import { Dumbbell } from 'lucide-react'
import { EquipmentIcon, type Equipment } from '../exercise/equipment-icon'
import { ListRow } from '../surfaces/list-row'

export function ExercisePerformanceRow({ exercise, description, value, comparison, equipment, onOpen }: {
  exercise: string; description?: string; value: string; comparison?: string; equipment?: Equipment; onOpen: () => void
}) {
  return (
    <ListRow title={exercise} description={description} onClick={onOpen} className="rounded-control border-0"
      icon={equipment ? <EquipmentIcon equipment={equipment} /> : <Dumbbell aria-hidden="true" />}
      compactIcon trailing={
        <span className="max-w-[40%] text-right wrap-anywhere">
          <span className="block text-sm font-semibold">{value}</span>
          {comparison && <span className="block text-xs text-primary">{comparison}</span>}
        </span>
      } />
  )
}
