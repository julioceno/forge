import { cva } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

const buttonStyle = cva(
  'tap-control inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-control border border-transparent px-4 text-sm font-bold motion-safe:transition-colors disabled:cursor-default [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-text-on-primary enabled:active:bg-primary-pressed data-[preview=pressed]:bg-primary-pressed disabled:bg-primary-muted disabled:text-control-disabled aria-busy:bg-primary aria-busy:text-text-on-primary',
        secondary: 'border-control-border bg-surface text-text-primary enabled:active:bg-primary-muted data-[preview=pressed]:bg-primary-muted disabled:text-control-disabled aria-busy:text-text-primary',
        ghost: 'text-primary enabled:active:bg-primary-muted data-[preview=pressed]:bg-primary-muted disabled:text-control-disabled aria-busy:text-primary',
        destructive: 'bg-danger-solid text-text-primary enabled:active:bg-danger-surface data-[preview=pressed]:bg-danger-surface disabled:bg-border disabled:text-control-disabled aria-busy:bg-danger-surface aria-busy:text-error',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

export type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  icon?: ReactNode
  loading?: boolean
  loadingLabel?: string
}

export function Button({
  variant, icon, loading, loadingLabel, children, className, disabled, type = 'button', ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined}
      className={twMerge(buttonStyle({ variant }), className)}>
      {loading ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : icon}
      {loading ? loadingLabel ?? children : children}
    </button>
  )
}
