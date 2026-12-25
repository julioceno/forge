import { useLayoutEffect, useRef, type RefObject } from 'react'
import { useLocation, useNavigationType, useViewTransitionState } from 'react-router'
import { useReducedMotion } from 'motion/react'

import { normalizeRoute, routeDirection } from './route-motion'
import { isNativeHistoryNavigation } from './native-history-motion'

export function useRouteMotion(main: RefObject<HTMLElement | null>, enabled: boolean) {
  const { pathname, state, key } = useLocation()
  const transitioning = useViewTransitionState(pathname)
  const navigation = useNavigationType()
  const reduced = useReducedMotion()
  const previous = useRef(normalizeRoute(pathname))
  const historyIndex = useRef<number | undefined>(window.history.state?.idx)

  useLayoutEffect(() => {
    const next = normalizeRoute(pathname)
    const before = previous.current
    previous.current = next
    const oldIndex = historyIndex.current
    const newIndex: number | undefined = window.history.state?.idx
    historyIndex.current = newIndex
    if (!enabled || before === next) return

    if (isNativeHistoryNavigation(key)) {
      document.documentElement.dataset.forgeNavigation = 'native'
      return
    }

    // Explicit returns to an ancestor are back transitions even when they use PUSH.
    const backwards = navigation === 'POP' && (oldIndex === undefined || newIndex === undefined || newIndex <= oldIndex)
    const direction = routeDirection(before, next, backwards, navigation === 'POP' ? undefined : state?.forgeDirection)

    document.documentElement.dataset.forgeNavigation = direction

    // Tab changes and browsers without a snapshot transition: no transform on a
    // scroll ancestor (fixed footers must
    // remain attached to the viewport). A quick fade still avoids a hard cut.
    if (!reduced && !transitioning) {
      const animation = main.current?.animate(
        [{ opacity: 0.77 }, { opacity: 1 }],
        { duration: 150, easing: 'ease-out' },
      )
      return () => animation?.cancel()
    }
  }, [pathname, key, navigation, enabled, main, reduced, state, transitioning])
}
