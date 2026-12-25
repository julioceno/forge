import { useContext, useLayoutEffect, useRef } from 'react'
import { StartupContext } from '../../app/splash/startup-context'

export function useOnboardingFocus(step: number) {
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLElement>(null)
  const { blocked } = useContext(StartupContext)
  useLayoutEffect(() => {
    if (blocked) return
    content.current?.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [blocked, step])
  return { heading, content }
}
