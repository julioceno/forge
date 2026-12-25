import { ChartNoAxesColumnIncreasing, Check, Dumbbell } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Card } from '../../components/forge/surfaces/card'

export function WelcomePreview() {
  const reduced = useReducedMotion()
  const items = [
    { icon: <Dumbbell className="size-8" />, accent: false },
    { icon: <div className="grid gap-1"><Check className="size-5 rounded-md bg-primary p-0.5 text-text-on-primary" /><Check className="size-5 rounded-md bg-primary p-0.5 text-text-on-primary" /></div>, accent: true },
    { icon: <ChartNoAxesColumnIncreasing className="size-8" />, accent: true },
  ]
  return (
    <div aria-hidden="true" className="mx-auto grid w-full max-w-60 gap-2.5">
      {items.map(({ icon, accent }, index) => (
        <motion.div key={index} initial={reduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.24, delay: reduced ? 0 : 0.035 * index, ease: 'easeOut' }}>
          <Card className="flex min-h-16 items-center gap-4 p-3">
            <span className={`grid size-10 shrink-0 place-items-center ${accent ? 'text-primary' : 'text-text-primary'}`}>{icon}</span>
            <div className="flex flex-1 flex-col gap-2">
              <span className="h-1.5 w-full rounded-full bg-control-border" />
              <span className="h-1.5 w-2/3 rounded-full bg-control-border" />
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}
