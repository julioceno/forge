import { CalendarDays, Dumbbell, Layers, Play } from 'lucide-react'
import { IconButton } from '../actions/icon-button'
import { ListRow } from '../surfaces/list-row'

export function RoutineCard({ name, description, exerciseCount, setCount, onOpen, onStart }: {
  name: string; description: string; exerciseCount: number; setCount: number; onOpen: () => void; onStart: () => void
}) {
  return (
    <ListRow title={name} icon={<CalendarDays aria-hidden="true" />} iconAccent onClick={onOpen}
      description={<>
        <span className="block text-sm">{description}</span>
        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-text-primary">
          <span className="inline-flex items-center gap-1.5"><Dumbbell aria-hidden="true" size={16} />{exerciseCount} exercícios</span>
          <span className="inline-flex items-center gap-1.5"><Layers aria-hidden="true" size={16} />{setCount} séries</span>
        </span>
      </>}
      secondaryAction={<IconButton variant="primary" aria-label={`Iniciar ${name}`} icon={<Play aria-hidden="true" fill="currentColor" />} onClick={onStart} />} />
  )
}
