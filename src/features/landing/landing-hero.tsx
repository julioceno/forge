import { ArrowDown, Download, Trophy } from 'lucide-react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { Card } from '../../components/forge/surfaces/card'
import { IconTile } from '../../components/forge/surfaces/icon-tile'
import phones from '../../assets/landing/forge-phones.webp'

type LandingHeroProps = {
  install: () => void
  installed: boolean
  requesting: boolean
}

export function LandingHero({ install, installed, requesting }: LandingHeroProps) {
  const reduced = useReducedMotion()
  const visual = useRef<HTMLDivElement>(null)
  const inView = useInView(visual)
  const float = !reduced && inView
  const enter = reduced ? false : { opacity: 0, y: 22 }
  const floatTransition = { duration: 5.8, ease: 'easeInOut' as const, repeat: Infinity }

  return (
    <section id="topo" className="overflow-hidden border-b border-border px-5 pt-8 text-center sm:pt-14">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 sm:gap-7">
        <motion.p initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.35 }}
          className="text-sm font-semibold text-primary sm:text-base">
          Seu treino. Suas regras.
        </motion.p>
        <motion.h1
          initial={enter} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl text-[clamp(2.4rem,7.9vw,6.8rem)] leading-[1.02] font-bold tracking-[-0.055em] text-balance"
        >
          Que carga você usou <span className="text-primary sm:block">da última vez?</span>
        </motion.h1>
        <motion.p initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.14 }}
          className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-xl">
          Pare de chutar o peso. O Forge guarda cada série para você treinar sabendo de onde partiu.
        </motion.p>
        <motion.div initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.2 }}
          className="flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:w-auto">
          <Button className="w-full rounded-full px-8 py-4 text-base sm:w-auto sm:min-h-14 sm:text-lg"
            icon={<Download aria-hidden="true" />} onClick={install} loading={requesting}>
            {installed ? 'Abrir Forge' : 'Instalar grátis'}
          </Button>
          <a href="#motivos" className="forge-press inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary">
            Por que usar <ArrowDown className="size-4" aria-hidden="true" />
          </a>
          {!installed && <Link to="/app" className="forge-press inline-flex min-h-11 items-center text-sm font-semibold text-primary">Abrir no navegador</Link>}
        </motion.div>
        <div ref={visual} className="relative isolate mt-1 w-full max-w-5xl sm:mt-6">
          <div aria-hidden="true" className="pointer-events-none absolute top-[15%] left-1/2 -z-10 aspect-square w-[150%] -translate-x-1/2 rounded-full border-t-2 border-primary/70 shadow-[0_-18px_95px_#8de57824]" />
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto -mb-1 w-[112%] max-w-[41rem] -translate-x-[5.4%] sm:w-full sm:translate-x-0 [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]"
          >
            <img src={phones} alt="Dois celulares mostrando a tela inicial e um treino em andamento no Forge"
              width={1265} height={1244} fetchPriority="high" decoding="async" className="h-auto w-full" />
          </motion.div>
          <motion.div aria-hidden="true" data-testid="landing-float-load"
            className="pointer-events-none absolute top-[29%] -left-1 text-left sm:top-[33%] sm:left-[2%]"
            animate={{ y: float ? [0, -10, 0] : 0 }} transition={float ? floatTransition : { duration: 0 }}>
            <Card className="rounded-2xl border-control-border/70 bg-surface/95 p-2.5 shadow-xl shadow-black/40 backdrop-blur-sm sm:p-4">
              <p className="text-[10px] text-text-secondary sm:text-xs">Supino reto</p>
              <p className="mt-1 text-base font-bold whitespace-nowrap sm:text-2xl">80 kg <span className="text-primary">× 10</span></p>
            </Card>
          </motion.div>
          <motion.div aria-hidden="true" data-testid="landing-float-record"
            className="pointer-events-none absolute right-0 bottom-[17%] text-left sm:right-[2%] sm:bottom-[35%]"
            animate={{ y: float ? [0, -10, 0] : 0 }} transition={float ? { ...floatTransition, delay: -2.9 } : { duration: 0 }}>
            <Card className="flex items-center gap-2 rounded-2xl border-control-border/70 bg-surface/95 p-2.5 shadow-xl shadow-black/40 backdrop-blur-sm sm:p-4">
              <IconTile accent className="hidden size-10 sm:grid"><Trophy aria-hidden="true" /></IconTile>
              <div>
                <p className="text-[10px] text-text-secondary sm:text-xs">Recorde pessoal</p>
                <p className="mt-1 text-base font-bold text-primary sm:text-2xl">Novo!</p>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
