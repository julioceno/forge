import type { ReactNode } from 'react'

export function Section({ group, children }: { group: readonly [id: string, label: string, description: string]; children: ReactNode }) {
  const [id, label, description] = group
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-5 space-y-4">
      <div>
        <h2 id={`${id}-title`} className="text-2xl leading-tight font-bold sm:text-[2rem]">{label}</h2>
        <p className="mt-1 text-sm text-text-secondary sm:text-base">{description}</p>
      </div>
      {children}
    </section>
  )
}
