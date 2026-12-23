import { ChartNoAxesColumnIncreasing, Dumbbell, House, Settings } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../components/forge/actions/icon-button'
import { AppHeader } from '../components/forge/navigation/app-header'
import { BottomNavigation } from '../components/forge/navigation/bottom-navigation'

const mainNavigation = [
  { value: 'inicio', label: 'Início', href: '/app', icon: <House aria-hidden="true" /> },
  { value: 'exercicios', label: 'Exercícios', href: '/app/exercicios', icon: <Dumbbell aria-hidden="true" /> },
  { value: 'progresso', label: 'Evolução', href: '/app#progresso', icon: <ChartNoAxesColumnIncreasing aria-hidden="true" /> },
  { value: 'ajustes', label: 'Ajustes', href: '#ajustes', icon: <Settings aria-hidden="true" /> },
] as const

const previewNavigation = [
  { ...mainNavigation[0], href: '#inicio' },
  { ...mainNavigation[1], value: 'treinos', label: 'Treinos', href: '#treinos' },
  { ...mainNavigation[2], href: '#progresso' },
  mainNavigation[3],
] as const

export function AppShell({ children }: { children?: ReactNode }) {
  const [notice, setNotice] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const main = useRef<HTMLElement>(null)
  const positions = useRef(new Map<string, number>())
  const inExercises = location.pathname.startsWith('/app/exercicios')
  const detail = inExercises && location.pathname.replace(/\/$/, '') !== '/app/exercicios'
  const preview = children !== undefined

  useLayoutEffect(() => {
    if (!main.current) return
    main.current.scrollTop = detail ? 0 : positions.current.get(location.pathname) ?? 0
    if (location.hash === '#progresso') document.getElementById('progresso')?.scrollIntoView({ block: 'start' })
  }, [detail, location.pathname, location.hash])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])

  function showSettings() {
    setNotice('Os ajustes serão disponibilizados em uma próxima etapa.')
  }

  function changePage(destination: string) {
    if (destination === 'ajustes') {
      showSettings()
      return
    }
    setNotice('')
    if (preview || (!inExercises && destination !== 'exercicios')) {
      document.getElementById(destination)?.scrollIntoView({ block: 'start' })
      return
    }
    if (destination === 'exercicios' && inExercises) {
      document.getElementById('inicio')?.scrollIntoView({ block: 'start' })
      return
    }
    const item = mainNavigation.find(({ value }) => value === destination)
    if (item) void navigate(item.href)
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-clip bg-background pt-[env(safe-area-inset-top)]">
      <a href="#conteudo-app" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:p-3">Ir para o conteúdo</a>
      <div id="ajustes" className="z-10 mx-auto w-full max-w-xl shrink-0 px-4 sm:px-6">
        <AppHeader variant="app" className="min-h-17 rounded-none border-0 bg-background px-0 [&_img]:ml-0"
          actions={!inExercises && <IconButton variant="secondary" className="rounded-full border-primary/30 bg-primary-muted text-primary"
            aria-label="Abrir ajustes" icon={<Settings aria-hidden="true" />} onClick={showSettings} />} />
      </div>
      <main ref={main} id="conteudo-app" tabIndex={-1}
        onScroll={(event) => { if (!detail) positions.current.set(location.pathname, event.currentTarget.scrollTop) }}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain outline-none [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent]">
        <div id="inicio" className={twMerge('mx-auto w-full max-w-xl px-4 pt-4 sm:px-6',
          detail ? 'flex min-h-full flex-col pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(5.75rem+env(safe-area-inset-bottom))]',
          inExercises && !detail && 'flex min-h-full flex-col')}>
          {children ?? <Outlet />}
        </div>
      </main>
      <div role="status" className={notice ? 'pointer-events-none fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 mx-auto w-fit max-w-sm rounded-control border border-control-border bg-surface-elevated px-3 py-2 text-sm shadow-lg' : 'sr-only'}>
        {notice}
      </div>
      {!detail && <BottomNavigation label="Navegação principal" value={inExercises ? 'exercicios' : 'inicio'}
        items={preview ? previewNavigation : mainNavigation} onChange={changePage} floating
        className="max-w-[34rem] bg-surface-elevated/95 shadow-black/60 backdrop-blur-sm [&_a]:min-h-12 [&_a_svg]:size-6" />}
    </div>
  )
}
