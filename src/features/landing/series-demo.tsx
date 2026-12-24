import { Check, Circle, RotateCcw } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Button } from '../../components/forge/actions/button'
import { Card } from '../../components/forge/surfaces/card'
import { Reveal } from './reveal'
import { useSeriesDemo } from './use-series-demo'

export function SeriesDemo() {
  const { sets, count, toggle, reset } = useSeriesDemo()
  const reduced = useReducedMotion()

  return (
    <section id="demonstracao" className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:grid-cols-2 md:gap-14 md:py-28">
      <Reveal>
        <p className="mb-4 text-sm font-semibold text-primary">Experimente aqui</p>
        <h2 className="text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.1] font-bold tracking-[-0.04em]">
          Terminou a série?<br />É só um toque.
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-text-secondary sm:text-lg">
          Toque nas séries para marcar como feitas. É assim que você acompanha seu treino no Forge.
        </p>
      </Reveal>
      <Reveal delay={0.06}>
        <Card className="space-y-3 rounded-[1.5rem] p-4 sm:p-5" aria-label="Demonstração de séries">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xl font-bold">Supino reto</h3>
            <p role="status" className="text-sm font-medium text-text-secondary">
              {count === sets.length ? <span className="text-primary">Concluído. Boa!</span> : `${count} de ${sets.length}`}
            </p>
          </div>
          <div role="progressbar" aria-label="Séries concluídas" aria-valuemin={0} aria-valuemax={sets.length}
            aria-valuenow={count} className="h-1.5 overflow-hidden rounded-full bg-border">
            <motion.div className="h-full origin-left rounded-full bg-primary"
              initial={false} animate={{ scaleX: count / sets.length }}
              transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          <div className="grid gap-2">
            {sets.map((set) => (
              <Button key={set.id} variant="secondary"
                className={`min-h-14 w-full justify-start gap-3 rounded-xl px-3 text-left font-medium sm:px-4 ${set.done ? 'border-primary/30 bg-primary-muted' : 'border-border bg-background'}`}
                aria-pressed={set.done} aria-label={`Série ${set.id}, ${set.weight} kg, ${set.reps} reps`}
                onClick={() => toggle(set.id)}>
                <motion.span
                  initial={false} animate={{ scale: reduced || !set.done ? 1 : [0.88, 1.12, 1] }}
                  transition={{ duration: reduced ? 0 : 0.22 }} aria-hidden="true"
                  className={`grid size-7 shrink-0 place-items-center rounded-full ${set.done ? 'bg-primary text-text-on-primary' : 'text-text-secondary'}`}>
                  {set.done ? <Check className="size-5" /> : <Circle className="size-6" />}
                </motion.span>
                <span className="flex-1">Série {set.id}</span>
                <span className="text-xs whitespace-nowrap text-text-secondary sm:text-sm">{set.weight} kg · {set.reps} reps</span>
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-text-secondary">Exemplo interativo. Nenhum dado é salvo.</p>
            <Button variant="ghost" className="min-h-11 px-2 text-xs" icon={<RotateCcw aria-hidden="true" />} onClick={reset}>Reiniciar</Button>
          </div>
        </Card>
      </Reveal>
    </section>
  )
}
