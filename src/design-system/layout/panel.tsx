import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Card } from '../../components/forge/surfaces/card'

export function Panel({ title, description, children, className, bare }: {
  title: string; description?: string; children: ReactNode; className?: string; bare?: boolean
}) {
  const Container = bare ? 'div' : Card
  return (
    <Container className={twMerge('min-w-0 space-y-4', !bare && 'p-3.5 sm:p-5', className)}>
      <div className={bare ? 'border-l-4 border-primary pl-2.5' : undefined}>
        <h3 className="text-lg font-bold">{title}</h3>
        {description && <p className="text-sm text-text-secondary">{description}</p>}
      </div>
      {children}
    </Container>
  )
}
