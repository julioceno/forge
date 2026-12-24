import { Trophy } from 'lucide-react'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

export function PersonalRecordCard({ exercise, description, value, improvement }: {
  exercise: string; description?: string; value: string; improvement?: string
}) {
  return (
    <Card className="flex items-center gap-2 rounded-control border-0 px-3 py-2.5">
      <IconTile accent className="size-9 rounded-lg [&_svg]:size-4"><Trophy aria-hidden="true" /></IconTile>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="text-sm font-semibold">{exercise}</p>
        {description && <p className="text-xs text-text-secondary">{description}</p>}
      </div>
      <div className="max-w-[40%] text-right wrap-anywhere">
        <p className="text-sm font-semibold">{value}</p>
        {improvement && <p className="text-xs text-primary">{improvement}</p>}
      </div>
    </Card>
  )
}
