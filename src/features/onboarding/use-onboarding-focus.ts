import { useLayoutEffect, useRef } from 'react'

export function useOnboardingFocus(step: number) {
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    content.current?.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [step])
  return { heading, content }
}
