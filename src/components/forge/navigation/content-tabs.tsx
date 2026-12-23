import { Tabs } from 'radix-ui'
import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

type Tab = { value: string; label: string; icon?: ReactNode; content: ReactNode }

export function ContentTabs({
  tabs, defaultValue, label, variant = 'underline',
}: { tabs: readonly Tab[]; defaultValue: string; label: string; variant?: 'underline' | 'pill' | 'icons' }) {
  return (
    <Tabs.Root defaultValue={defaultValue}>
      <Tabs.List aria-label={label} className={twMerge('flex rounded-panel border border-border bg-surface p-1', variant === 'pill' && 'rounded-full')}>
        {tabs.map(({ value, label: tabLabel, icon }) => (
          <Tabs.Trigger key={value} value={value} className={twMerge(
            'tap-control relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1 text-center text-xs leading-tight font-medium text-text-secondary enabled:active:bg-primary-muted data-[state=active]:font-bold [&_svg]:size-5',
            variant === 'pill'
              ? 'rounded-full data-[state=active]:bg-primary data-[state=active]:text-text-on-primary'
              : 'rounded-lg data-[state=active]:after:absolute data-[state=active]:after:inset-x-2 data-[state=active]:after:bottom-0 data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-primary',
            variant === 'icons' ? 'data-[state=active]:text-primary' : variant === 'underline' && 'data-[state=active]:text-text-primary',
          )}>
            {variant === 'icons' && icon}<span className="max-w-full break-words">{tabLabel}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(({ value, content }) => (
        <Tabs.Content key={value} value={value} forceMount
          className="rounded-lg px-2 py-2 text-xs text-text-secondary data-[state=inactive]:hidden">
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
