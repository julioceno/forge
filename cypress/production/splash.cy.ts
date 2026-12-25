/// <reference types="cypress" />

import { androidPhone, splash } from '../helpers/installed-phone'

function setOffline(offline: boolean) {
  return Cypress.automation('remote:debugger:protocol', {
    command: 'Network.emulateNetworkConditions',
    params: { offline, latency: 0, downloadThroughput: offline ? 0 : -1, uploadThroughput: offline ? 0 : -1 },
  })
}

// The service worker can deliver a document without the Cypress proxy's before-load hook.
function observeOfflineLaunch(userAgent: string, splashSelector: string) {
  if (!location.pathname.startsWith('/app/treino')) return

  Object.defineProperty(navigator, 'userAgent', { value: userAgent })
  const matchMedia = window.matchMedia.bind(window)
  window.matchMedia = (query) => {
    const result = matchMedia(query)
    if (query === '(display-mode: standalone)') Object.defineProperty(result, 'matches', { value: true })
    return result
  }

  const observer = new MutationObserver(() => {
    if (document.querySelector(splashSelector)?.getAttribute('data-playback') !== 'complete') return
    document.querySelector('[data-forge-app]')?.setAttribute('data-shell-observed-during-splash', '')
    observer.disconnect()
  })
  observer.observe(document, { subtree: true, childList: true, attributeFilter: ['data-playback'] })
}

describe('Splash offline no build de produção', () => {
  let launchScript: string | undefined
  afterEach(async () => {
    if (Cypress.browser.family !== 'chromium') return
    await setOffline(false)
    if (launchScript) {
      await Cypress.automation('remote:debugger:protocol', {
        command: 'Page.removeScriptToEvaluateOnNewDocument',
        params: { identifier: launchScript },
      })
    }
  })

  it('carrega o Lottie sem rede e recupera um treino ativo sem remontar o shell', () => {
    if (Cypress.browser.family !== 'chromium') throw new Error('Execute este teste em um navegador Chromium.')

    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onsuccess = () => resolve()
      remove.onerror = remove.onblocked = () => reject(remove.error)
    }))
    cy.window().then({ timeout: 15000 }, (win) => win.navigator.serviceWorker.ready)
    cy.window().should((win) => expect(win.navigator.serviceWorker.controller).not.to.equal(null))
    cy.visit('/app')
    cy.contains('button', 'Começar').click()
    cy.contains('button', 'Continuar').click()
    cy.contains('button', 'Explorar o Forge').click()
    cy.get('#treinos').contains('button', /^Treino livre$/).click()
    cy.contains('button', /^Adicionar exercício$/).click()
    cy.get('[role="dialog"]').contains('button', 'Supino reto').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')

    cy.then(() => setOffline(true))
    cy.window().should((win) => expect(win.navigator.onLine).to.equal(false))
    cy.then(async () => {
      const { identifier } = await Cypress.automation('remote:debugger:protocol', {
        command: 'Page.addScriptToEvaluateOnNewDocument',
        params: {
          source: `(${observeOfflineLaunch.toString()})(${JSON.stringify(androidPhone)}, ${JSON.stringify(splash)})`,
        },
      })
      launchScript = identifier
    })
    cy.reload()
    cy.window().should((win) => {
      expect(win.navigator.onLine).to.equal(false)
      expect(win.matchMedia('(display-mode: standalone)').matches).to.equal(true)
    })
    cy.get('[data-forge-app]').should('have.attr', 'data-shell-observed-during-splash')
    cy.get(splash).should('not.exist')
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
  })
})
