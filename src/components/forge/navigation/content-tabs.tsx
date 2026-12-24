import { Tabs } from 'radix-ui'
import { useId, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { twMerge } from 'tailwind-merge'

type Tab = { value: string; label: string; icon?: ReactNode; content: ReactNode }

export function ContentTabs({
  tabs, defaultValue, label, variant = 'underline',
}: { tabs: readonly Tab[]; defaultValue: string; label: string; variant?: 'underline' | 'pill' | 'icons' }) {
  const id = useId()
  const [selected, setSelected] = useState(defaultValue)
  const reduced = useReducedMotion()
  return (
    <Tabs.Root value={selected} onValueChange={setSelected}>
      <Tabs.List aria-label={label} className={twMerge('flex rounded-panel border border-border bg-surface p-1', variant === 'pill' && 'rounded-full')}>
        {tabs.map(({ value, label: tabLabel, icon }) => (
          <Tabs.Trigger key={value} value={value} className={twMerge(
            'tap-control forge-choice relative isolate flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1 text-center text-xs leading-tight font-medium text-text-secondary enabled:active:bg-primary-muted data-[state=active]:font-bold [&_svg]:size-5',
            variant === 'pill'
              ? 'rounded-full data-[state=active]:text-text-on-primary'
              : 'rounded-lg',
            variant === 'icons' ? 'data-[state=active]:text-primary' : variant === 'underline' && 'data-[state=active]:text-text-primary',
          )}>
            {selected === value && <motion.span aria-hidden="true" layoutId={`${id}-tab`}
              className={twMerge('pointer-events-none absolute -z-10 bg-primary', variant === 'pill' ? 'inset-0 rounded-full' : 'inset-x-2 bottom-0 h-0.5 rounded-full')}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 36 }} />}
            {variant === 'icons' && icon}<span className="max-w-full break-words">{tabLabel}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(({ value, content }) => (
        <Tabs.Content key={value} value={value} forceMount
          className="forge-tab-panel rounded-lg px-2 py-2 text-xs text-text-secondary data-[state=inactive]:hidden">
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
