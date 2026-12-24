import { motion, useReducedMotion } from 'motion/react'
import { twMerge } from 'tailwind-merge'

export function StepIndicator({ step, total, className }: { step: number; total: number; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <div role="progressbar" aria-label="Progresso das boas-vindas" aria-valuemin={1} aria-valuemax={total}
      aria-valuenow={step} aria-valuetext={`Etapa ${step} de ${total}`}
      className={twMerge('flex w-full max-w-48 gap-2.5', className)}>
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-control-border">
          <motion.span aria-hidden="true" className="absolute inset-0 origin-left rounded-full bg-primary"
            initial={false} animate={{ scaleX: index < step ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }} />
        </div>
      ))}
    </div>
  )
}
