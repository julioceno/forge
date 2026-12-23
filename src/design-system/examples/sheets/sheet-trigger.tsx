import type { ReactNode } from 'react'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'

export function SheetTrigger({ icon, name, description, children }: { icon: ReactNode; name: string; description: string; children: ReactNode }) {
  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center gap-3">
        <IconTile>{icon}</IconTile>
        <div>
          <h3 className="text-base leading-tight font-bold">{name}</h3>
          <p className="mt-1 text-sm text-text-secondary">{description}</p>
        </div>
      </div>
      {children}
    </Card>
  )
}
