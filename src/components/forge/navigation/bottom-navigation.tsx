import { useId, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { twMerge } from 'tailwind-merge'

type NavigationItem = { value: string; label: string; icon: ReactNode; href: string }

export function BottomNavigation({
  items, value, onChange, hideLabels, label, floating, className,
}: {
  items: readonly NavigationItem[]
  value: string
  onChange?: (value: string) => void
  hideLabels?: boolean
  label: string
  floating?: boolean
  className?: string
}) {
  const id = useId()
  const reduced = useReducedMotion()
  return (
    <nav data-forge-bottom-nav aria-label={label} className={twMerge('flex rounded-full border border-control-border bg-surface p-1.5',
      floating && 'fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-xl shadow-xl', className)}>
      {items.map(({ value: itemValue, label: itemLabel, icon, href }) => (
        <a key={itemValue} href={href} aria-current={value === itemValue ? 'page' : undefined}
          onClick={(event) => {
            if (onChange && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault()
              onChange(itemValue)
            }
          }}
          className="tap-control relative isolate flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full px-1 py-1 text-center text-[11px] leading-tight font-semibold active:bg-primary-muted aria-[current=page]:text-primary [&_svg]:size-5 [&_svg]:shrink-0">
          {value === itemValue && <motion.span aria-hidden="true" layoutId={`${id}-active`}
            className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-primary-muted"
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 36 }} />}
          {icon}<span className={hideLabels ? 'sr-only' : 'break-words'}>{itemLabel}</span>
        </a>
      ))}
    </nav>
  )
}
