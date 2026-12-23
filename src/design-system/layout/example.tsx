import type { ReactNode } from 'react'

export function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-text-secondary">{label}</h4>
      {children}
    </div>
  )
}
