import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Button, type ButtonProps } from './button'

type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> & {
  icon: ReactNode
  'aria-label': string
}

export function IconButton({ className, variant, ...props }: IconButtonProps) {
  return <Button {...props} variant={variant} className={twMerge(
    'size-12 p-0',
    variant === 'destructive' && 'bg-danger-surface text-error',
    variant === 'primary' && 'enabled:active:bg-forest-dark enabled:active:text-primary data-[preview=pressed]:bg-forest-dark data-[preview=pressed]:text-primary disabled:bg-border data-[preview=pressed]:disabled:bg-border aria-busy:bg-primary',
    className,
  )} />
}
