import { useLocation, useNavigate, resolvePath, type NavigateFunction, type NavigateOptions, type To } from 'react-router'
import { isTabChange, normalizeRoute } from './route-motion'
import { isAppleTouchDevice, markAppHistoryNavigation } from './native-history-motion'

/** Opt in to the router's snapshot transition without remounting the route tree. */
export function useAppNavigate(): NavigateFunction {
  const navigate = useNavigate()
  const location = useLocation()

  function move(to: number): ReturnType<NavigateFunction>
  function move(to: To, options?: NavigateOptions): ReturnType<NavigateFunction>
  function move(to: To | number, options?: NavigateOptions) {
    if (typeof to === 'number') {
      if (!isAppleTouchDevice()) return navigate(to)
      const clearIntent = markAppHistoryNavigation(location.key)
      return Promise.resolve(navigate(to)).finally(clearIntent)
    }
    const destination = resolvePath(to, location.pathname)
    const changedScreen = normalizeRoute(destination.pathname) !== normalizeRoute(location.pathname)
    const modalOpen = Boolean(document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'))
    return navigate(to, {
      ...options,
      viewTransition: changedScreen && !isTabChange(location.pathname, destination.pathname) && !modalOpen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
  }

  return move
}
