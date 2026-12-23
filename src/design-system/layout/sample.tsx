import type { ReactNode } from 'react'

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {children}
      <p className="mt-auto text-center text-xs text-text-secondary">{label}</p>
    </div>
  )
}
