import { useContext, useLayoutEffect } from 'react'
import { StartupContext } from './startup-context'

export function useStartupReady(ready: boolean) {
  const { markReady } = useContext(StartupContext)
  useLayoutEffect(() => {
    if (ready) markReady()
  }, [ready, markReady])
}
