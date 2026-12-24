import { useEffect, useLayoutEffect, useRef, useState, type UIEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'

export function useAppShell(preview: boolean, navigation: readonly { value: string; href: string }[]) {
  const [notice, setNotice] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const main = useRef<HTMLElement>(null)
  const positions = useRef(new Map<string, number>())
  const inExercises = location.pathname.startsWith('/app/exercicios')
  const inRoutines = location.pathname.startsWith('/app/fichas')
  const inWorkout = location.pathname.startsWith('/app/treino')
  const inHistory = location.pathname.startsWith('/app/historico')
  const inEvolution = location.pathname.startsWith('/app/evolucao')
  const atHome = !inExercises && !inRoutines && !inWorkout && !inHistory && !inEvolution
  const active = inExercises ? 'exercicios' : inRoutines ? 'fichas' : inEvolution || inHistory ? 'progresso' : 'inicio'
  const path = location.pathname.replace(/\/$/, '')
  const detail = inWorkout
    || (inHistory && path !== '/app/historico')
    || (inEvolution && path !== '/app/evolucao')
    || ((inExercises || inRoutines) && path !== `/app/${active}`)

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
    if (preview || (atHome && destination === 'inicio')) {
      document.getElementById(destination)?.scrollIntoView({ block: 'start' })
      return
    }
    if (destination === active && !inHistory) {
      main.current?.scrollTo({ top: 0 })
      return
    }
    const item = navigation.find(({ value }) => value === destination)
    if (item) void navigate(item.href)
  }

  function rememberScroll(event: UIEvent<HTMLElement>) {
    if (!detail) positions.current.set(location.pathname, event.currentTarget.scrollTop)
  }

  return { notice, main, atHome, active, detail, inWorkout, showSettings, changePage, rememberScroll }
}
