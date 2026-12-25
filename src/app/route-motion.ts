const mainTabs = ['/app', '/app/exercicios', '/app/fichas', '/app/evolucao', '/app/ajustes']
export const normalizeRoute = (path: string) => path.replace(/\/$/, '') || '/'
const depth = (path: string) => path.split('/').filter(Boolean).length

export function routeDirection(before: string, next: string, pop: boolean, explicit?: unknown) {
  const previousTab = mainTabs.indexOf(normalizeRoute(before))
  const nextTab = mainTabs.indexOf(normalizeRoute(next))
  if (previousTab >= 0 && nextTab >= 0 && previousTab !== nextTab) {
    return nextTab > previousTab ? 'tab-forward' : 'tab-back'
  }
  if (next === '/app' || before.startsWith(next + '/') || depth(next) < depth(before)) return 'back'
  if (next.startsWith(before + '/')) return 'forward'
  if (!pop && explicit === 'back') return 'back'
  return pop ? 'back' : 'forward'
}
