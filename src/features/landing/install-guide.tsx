import { Share, Compass, Download, EllipsisVertical, Globe, Plus, Smartphone, type LucideIcon } from 'lucide-react'
import { Card } from '../../components/forge/surfaces/card'
import { Button } from '../../components/forge/actions/button'
import { IconTile } from '../../components/forge/surfaces/icon-tile'
import { Reveal } from './reveal'

type InstallStep = { title: string; description: string; icon: LucideIcon; visual: string }

const iphone: InstallStep[] = [
  { title: 'Abra no Safari', description: 'Acesse esta página pelo Safari. Se veio de um link em outro app, abra no Safari.', icon: Compass, visual: 'Safari · Forge' },
  { title: 'Toque em Compartilhar', description: 'No menu da página ou na barra do Safari, toque no ícone de compartilhamento.', icon: Share, visual: 'Compartilhar' },
  { title: 'Adicione à Tela de Início', description: 'Escolha “Adicionar à Tela de Início”. Se aparecer, ative “Abrir como App da Web” e confirme em Adicionar.', icon: Plus, visual: 'Adicionar' },
]

const android: InstallStep[] = [
  { title: 'Abra no Chrome', description: 'Acesse esta página pelo Google Chrome no seu celular.', icon: Globe, visual: 'Chrome · Forge' },
  { title: 'Abra o menu', description: 'Toque nos três pontinhos ao lado da barra de endereço.', icon: EllipsisVertical, visual: 'Menu do Chrome' },
  { title: 'Instale o Forge', description: 'Escolha “Instalar app” ou “Adicionar à tela inicial” (pode aparecer como “Instalar e criar atalho”) e confirme.', icon: Download, visual: 'Instalar app' },
]

export function InstallGuide({ canPrompt, requesting, install }: {
  canPrompt: boolean
  requesting: boolean
  install: () => void
}) {
  return (
    <section id="instalar" aria-labelledby="instalar-titulo" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16 md:py-28">
      <Reveal>
        <p className="mb-4 text-sm font-semibold text-primary">Sem loja de aplicativos</p>
        <h2 id="instalar-titulo" tabIndex={-1} className="text-[clamp(2rem,4.4vw,3.4rem)] leading-tight font-bold tracking-[-0.04em] outline-none">
          Seu Forge na tela inicial.
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
          Instale pelo navegador em poucos passos. Depois, abra pelo ícone, como qualquer outro aplicativo.
        </p>
        {canPrompt && <Button className="mt-6 rounded-full px-6" onClick={install} loading={requesting}
          icon={<Download aria-hidden="true" />}>Instalar neste dispositivo</Button>}
      </Reveal>
      <div className="mt-9 grid gap-5 md:grid-cols-2 md:gap-7">
        {[{ title: 'iPhone', subtitle: 'iOS · Safari', steps: iphone }, { title: 'Android', subtitle: 'Google Chrome', steps: android }].map((platform) => (
          <Reveal key={platform.title} className="h-full">
            <Card className="h-full rounded-[1.5rem] p-4 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <IconTile accent className="size-12"><Smartphone aria-hidden="true" /></IconTile>
                <div><h3 className="text-xl font-bold">{platform.title}</h3><p className="text-sm text-text-secondary">{platform.subtitle}</p></div>
              </div>
              <ol aria-label={`Como instalar no ${platform.title}`} className="divide-y divide-border">
                {platform.steps.map(({ title, description, icon: Icon, visual }, index) => (
                  <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-4 first:pt-0 last:pb-0">
                    <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-primary-muted text-xs font-bold text-primary">{index + 1}</span>
                    <div className="min-w-0">
                      <h4 className="pt-0.5 font-semibold">{title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-text-secondary">{description}</p>
                      <div aria-hidden="true" className="mt-3 flex items-center gap-2.5 rounded-xl border border-control-border/70 bg-background p-2.5">
                        <IconTile accent className="size-9 rounded-lg [&_svg]:size-5"><Icon /></IconTile>
                        <span className="min-w-0 text-xs font-semibold text-text-primary sm:text-sm">{visual}</span>
                        {index === 2 && <img src="/icons/forge-192.png" alt="" width={36} height={36} loading="lazy" className="ml-auto size-8 rounded-lg" />}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6 flex flex-wrap items-center gap-3">
        <img src="/icons/forge-192.png" alt="" width={48} height={48} loading="lazy" className="size-12 rounded-xl" />
        <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
          Pronto! Abra o Forge pelo novo ícone. Recomendamos instalar antes de registrar seus treinos; os dados ficam neste dispositivo.
        </p>
      </Reveal>
    </section>
  )
}
