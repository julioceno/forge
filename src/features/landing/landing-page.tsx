import { ArrowUpRight, Download } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../../assets/brand/forge-logo-horizontal.svg'
import { Button } from '../../components/forge/actions/button'
import { ProgressChart } from '../../components/forge/progress/progress-chart'
import { GithubLink } from './github-link'
import { LandingHero } from './landing-hero'
import { Reveal } from './reveal'
import { SeriesDemo } from './series-demo'
import { InstallGuide } from './install-guide'
import { usePwaInstall } from './use-pwa-install'

const reasons = [
  ['A memória falha no meio do treino.', 'Foram 30 ou 35 kg? Consulte o histórico e não precise adivinhar.'],
  ['Sem registro, não dá para saber se evoluiu.', 'Veja o volume de treino, seus recordes, os músculos que mais treina e o seu peso corporal.'],
  ['Constância é o que mais custa.', 'Sua sequência e os dias treinados na semana ficam à vista, para dar vontade de não furar.'],
  ['A ficha de papel some.', 'Monte suas fichas no celular e siga o treino com cronômetro de descanso. Esqueceu de marcar? Registre depois.'],
  ['Sem mensalidade, cadastro ou sinal.', 'Grátis e sem cadastro. Depois de preparar o app, você pode treinar offline; seus registros ficam no dispositivo.'],
]

const weeks = [
  { label: 'Sem 1', value: 1200 },
  { label: 'Sem 2', value: 1800 },
  { label: 'Sem 3', value: 2500 },
  { label: 'Sem 4', value: 3500 },
]

export default function LandingPage() {
  const installer = usePwaInstall()
  const { install, installed, requesting } = installer

  return (
    <div data-forge-landing className="min-h-dvh bg-background text-text-primary">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:py-7">
        <a href="#topo" aria-label="Forge, início" className="inline-flex min-h-11 items-center">
          <img src={logo} alt="Forge" width={333} height={82} className="h-auto w-24 sm:w-36" />
        </a>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <GithubLink compact />
          <Button onClick={install} loading={requesting} className="rounded-full px-3 sm:px-6">
            {installed ? 'Abrir Forge' : 'Instalar'}
          </Button>
        </div>
      </header>
      <main>
        <LandingHero install={install} installed={installed} requesting={requesting} />
        <section id="motivos" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16 md:pt-28 md:pb-16">
          <Reveal>
            <h2 className="mb-9 max-w-3xl text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.1] font-bold tracking-[-0.04em] md:mb-12">
              Treinar sem anotar é <span className="text-primary">começar do zero toda vez.</span>
            </h2>
          </Reveal>
          <div className="divide-y divide-border border-y border-border">
            {reasons.map(([title, description]) => (
              <Reveal key={title}>
                <div className="grid gap-3 py-6 md:grid-cols-2 md:gap-12 md:py-9">
                  <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
                  <p className="max-w-xl leading-relaxed text-text-secondary sm:text-lg">{description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
        <SeriesDemo />
        <section id="evolucao" className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:grid-cols-2 md:gap-14 md:py-28">
          <Reveal className="md:order-2">
            <p className="mb-4 text-sm font-semibold text-primary">Progresso que você consegue ver</p>
            <h2 className="text-[clamp(2rem,4.4vw,3.4rem)] leading-tight font-bold tracking-[-0.04em]">Veja sua evolução.</h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-text-secondary sm:text-lg">
              Peso levantado, recordes e sequência de treinos, tudo em um só lugar.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="md:order-1">
            <ProgressChart title="Volume semanal" description="Exemplo ilustrativo de evolução" data={weeks}
              unit="kg" ticks={[0, 1000, 2000, 3000, 4000]} variant="bar" animateBars />
          </Reveal>
        </section>
        <InstallGuide canPrompt={installer.canPrompt} requesting={requesting} install={install} />
        <section aria-labelledby="cta-final" className="border-y border-border bg-surface px-5 py-16 text-center md:py-24">
          <Reveal>
            <h2 id="cta-final" className="mx-auto max-w-3xl text-[clamp(2rem,4.4vw,3.8rem)] leading-tight font-bold tracking-[-0.04em]">
              Pronto para treinar <span className="text-primary">do seu jeito?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md leading-relaxed text-text-secondary">Comece hoje. Registre cada série e acompanhe seu progresso.</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Button className="min-h-14 w-full rounded-full px-8 text-base sm:w-auto" icon={<Download aria-hidden="true" />}
                onClick={install} loading={requesting}>{installed ? 'Abrir Forge' : 'Instalar grátis'}</Button>
              {!installed && <Link to="/app" className="forge-press inline-flex min-h-12 items-center gap-1 font-semibold text-primary">
                Abrir no navegador <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>}
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-text-secondary">
        <span>Forge · Feito para você melhorar seus treinos.</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <GithubLink />
          <a className="inline-flex min-h-11 items-center font-semibold hover:text-primary" href="#topo">Voltar ao topo ↑</a>
        </div>
      </footer>
    </div>
  )
}
