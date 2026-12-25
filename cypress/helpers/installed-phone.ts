/// <reference types="cypress" />

export const androidPhone = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36'
export const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'
export const desktop = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'
export const splash = '[data-cy="forge-splash"]'

export function emulateLaunch(
  win: Cypress.AUTWindow,
  { userAgent = androidPhone, standalone = true, iosStandalone = false, reduced = false } = {},
) {
  Object.defineProperties(win.navigator, {
    userAgent: { configurable: true, value: userAgent },
    standalone: { configurable: true, value: iosStandalone },
  })
  const matchMedia = win.matchMedia.bind(win)
  win.matchMedia = (query) => {
    const result = matchMedia(query)
    if (query === '(display-mode: standalone)' || query === '(prefers-reduced-motion: reduce)') {
      Object.defineProperty(result, 'matches', { value: query.includes('standalone') ? standalone : reduced })
    }
    return result
  }
}

/** Let the real IndexedDB request run while deferring delivery of its success to the app. */
export function holdDatabaseRead(win: Cypress.AUTWindow, release: Promise<unknown>) {
  const open = win.indexedDB.open.bind(win.indexedDB)
  const stub = Cypress.sinon.stub(win.indexedDB, 'open').callsFake((name, version) => {
    stub.restore()
    const request = open(name, version)
    Object.defineProperty(request, 'onsuccess', {
      set(handler: (event: Event) => void) {
        request.addEventListener('success', (event) => { void release.then(() => handler.call(request, event)) })
      },
    })
    return request
  })
}
