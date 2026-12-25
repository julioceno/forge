import type { ReactNode } from 'react'
import { SplashScreen } from './splash-screen'
import { StartupContext } from './startup-context'
import { useSplash } from './use-splash'

export function AppStartup({ children }: { children: ReactNode }) {
  const splash = useSplash()
  const { dismissed, markReady } = splash

  return (
    <StartupContext.Provider value={{ blocked: !dismissed, markReady }}>
      <div className="contents" inert={!dismissed}>{children}</div>
      {!dismissed && <SplashScreen {...splash} />}
    </StartupContext.Provider>
  )
}
