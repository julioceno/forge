import type { createBrowserRouter } from 'react-router'
import { normalizeRoute } from './route-motion'

type Router = ReturnType<typeof createBrowserRouter>

export function isAppleTouchDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

let explicitHistory: { key: string } | undefined
let nativeLocationKey: string | undefined

// Only calls to the application's numeric navigate opt in to an animated POP.
export function markAppHistoryNavigation(key: string) {
  const intent = { key }
  explicitHistory = intent
  return () => {
    if (explicitHistory === intent) explicitHistory = undefined
  }
}

export function isNativeHistoryNavigation(key: string) {
  return nativeLocationKey === key
}

/**
 * React Router 8 replays saved view-transition pairs on POP even if the
 * navigation did not request an animation. Filter that notification before
 * RouterProvider starts a second snapshot over iOS's native back gesture.
 * Keep this version-specific adapter isolated; no change to browser history.
 */
export function respectNativeHistoryMotion(router: Router) {
  if (!isAppleTouchDevice()) return

  const subscribe = router.subscribe.bind(router)
  let previous = router.state.location
  router.subscribe = (listener) => subscribe((state, options) => {
    const next = state.location
    const changedEntry = previous.key !== next.key || previous.pathname !== next.pathname
    if (!changedEntry) {
      listener(state, state.historyAction === 'POP'
        ? { ...options, viewTransitionOpts: undefined }
        : options)
      return
    }

    const explicit = explicitHistory?.key === previous.key
    explicitHistory = undefined
    nativeLocationKey = undefined
    const sameScreen = normalizeRoute(previous.pathname) === normalizeRoute(next.pathname)
    const nativePop = state.historyAction === 'POP' && !explicit
    const before = previous
    previous = next

    if (nativePop && !sameScreen) {
      nativeLocationKey = next.key
      // Also hide any still-running snapshot from the preceding push.
      document.documentElement.dataset.forgeNavigation = 'native'
      // Newer engines expose the transition itself; CSS covers older Safari.
      const active = (document as Document & { activeViewTransition?: ViewTransition | null }).activeViewTransition
      active?.skipTransition()
    }

    if (state.historyAction === 'POP' && (nativePop || sameScreen)) {
      listener(state, { ...options, viewTransitionOpts: undefined, flushSync: (nativePop && !sameScreen) || options.flushSync })
    } else if (state.historyAction === 'POP' && explicit
      && typeof document.startViewTransition === 'function'
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      listener(state, { ...options, viewTransitionOpts: options.viewTransitionOpts ?? {
        currentLocation: before,
        nextLocation: next,
      } })
    } else if (state.historyAction === 'POP' && explicit) {
      listener(state, { ...options, viewTransitionOpts: undefined })
    } else {
      listener(state, options)
    }
  })
}
