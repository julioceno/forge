import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

export const fieldStyle = 'w-full min-w-0 rounded-control border border-control-border bg-surface px-3 text-base text-text-primary placeholder:text-text-secondary disabled:bg-surface-elevated disabled:text-control-disabled disabled:placeholder:text-control-disabled focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary data-[preview=focus]:border-primary data-[preview=focus]:ring-1 data-[preview=focus]:ring-primary aria-invalid:border-error aria-invalid:focus:ring-error'

export type FieldDetails = { label: string; error?: string; hideLabel?: boolean }

export function Field({ id, label, error, hideLabel, children }: FieldDetails & { id: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className={twMerge('block text-sm font-semibold', hideLabel && 'sr-only')}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="flex items-start gap-1.5 text-xs leading-4 text-error">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />{error}
      </p>}
    </div>
  )
}
