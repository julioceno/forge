import { ChartNoAxesColumnIncreasing, Dumbbell, House, Settings } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import { IconButton } from '../components/forge/actions/icon-button'
import { AppHeader } from '../components/forge/navigation/app-header'
import { BottomNavigation } from '../components/forge/navigation/bottom-navigation'

const mainNavigation = [
  { value: 'inicio', label: 'Início', href: '#inicio', icon: <House aria-hidden="true" /> },
  { value: 'treinos', label: 'Treinos', href: '#treinos', icon: <Dumbbell aria-hidden="true" /> },
  { value: 'progresso', label: 'Evolução', href: '#progresso', icon: <ChartNoAxesColumnIncreasing aria-hidden="true" /> },
  { value: 'ajustes', label: 'Ajustes', href: '#ajustes', icon: <Settings aria-hidden="true" /> },
] as const

export function AppShell({ children }: { children?: ReactNode }) {
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])

  function showSettings() {
    setNotice('Os ajustes serão disponibilizados em uma próxima etapa.')
  }

  function navigate(destination: string) {
    if (destination === 'ajustes') {
      showSettings()
      return
    }
    setNotice('')
    document.getElementById(destination)?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-clip bg-background pt-[env(safe-area-inset-top)]">
      <a href="#conteudo-app" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:p-3">Ir para o conteúdo</a>
      <div id="ajustes" className="z-10 mx-auto w-full max-w-xl shrink-0 px-4 sm:px-6">
        <AppHeader variant="app" className="min-h-17 rounded-none border-0 bg-background px-0 [&_img]:ml-0"
          actions={<IconButton variant="secondary" className="rounded-full border-primary/30 bg-primary-muted text-primary"
            aria-label="Abrir ajustes" icon={<Settings aria-hidden="true" />} onClick={showSettings} />} />
      </div>
      <main id="conteudo-app" tabIndex={-1} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain outline-none [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent]">
        <div id="inicio" className="mx-auto w-full max-w-xl px-4 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:px-6">
          {children ?? <Outlet />}
        </div>
      </main>
      <div role="status" className={notice ? 'pointer-events-none fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 mx-auto w-fit max-w-sm rounded-control border border-control-border bg-surface-elevated px-3 py-2 text-sm shadow-lg' : 'sr-only'}>
        {notice}
      </div>
      <BottomNavigation label="Navegação principal" value="inicio" items={mainNavigation} onChange={navigate} floating
        className="max-w-[34rem] bg-surface-elevated/95 shadow-black/60 backdrop-blur-sm [&_a]:min-h-12 [&_a_svg]:size-6" />
    </div>
  )
}
