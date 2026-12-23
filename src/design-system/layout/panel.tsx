import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Card } from '../../components/forge/surfaces/card'

export function Panel({ title, description, children, className }: {
  title: string; description?: string; children: ReactNode; className?: string
}) {
  return (
    <Card className={twMerge('min-w-0 space-y-4 p-3.5 sm:p-5', className)}>
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        {description && <p className="text-sm text-text-secondary">{description}</p>}
      </div>
      {children}
    </Card>
  )
}
