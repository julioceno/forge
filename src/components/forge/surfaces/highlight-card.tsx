import type { ReactNode } from 'react'
import { Card } from './card'
import { IconTile } from './icon-tile'

export function HighlightCard({
  icon, label, title, detail, action,
}: { icon: ReactNode; label: string; title: string; detail?: ReactNode; action: ReactNode }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <IconTile accent>{icon}</IconTile>
        <div className="min-w-0">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="text-2xl font-bold">{title}</p>
          {detail && <div className="mt-1 text-sm text-text-secondary">{detail}</div>}
        </div>
      </div>
      {action}
    </Card>
  )
}
