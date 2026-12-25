/// <reference types="cypress" />

// Execute contra o build servido pelo Vite Preview, não o servidor de desenvolvimento.
describe('Boas-vindas offline no PWA de produção', () => {
  afterEach(() => {
    if (Cypress.browser.family !== 'chromium') return
    return Cypress.automation('remote:debugger:protocol', {
      command: 'Network.emulateNetworkConditions',
      params: { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
    })
  })

  it('conclui o primeiro acesso e reabre a ficha sem rede após preparar o Service Worker', () => {
    if (Cypress.browser.family !== 'chromium') {
      throw new Error('Execute este teste em um navegador Chromium.')
    }
    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onsuccess = () => resolve()
      remove.onerror = remove.onblocked = () => reject(remove.error)
      win.localStorage.clear()
    }))
    cy.visit('/app')
    cy.contains('h1', 'Bem-vindo ao Forge').should('be.visible')
    cy.window().then({ timeout: 15000 }, (win) => win.navigator.serviceWorker.ready)
    cy.window().should((win) => expect(win.navigator.serviceWorker.controller).not.to.equal(null))
    cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Network.enable' }))
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Network.emulateNetworkConditions',
      params: { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 },
    }))
    cy.window().should((win) => expect(win.navigator.onLine).to.equal(false))
    cy.contains('button', 'Começar').click()
    cy.contains('button', 'Continuar').click()
    cy.contains('button', 'Criar minha primeira ficha').click()
    cy.contains('h1', 'Nova ficha').should('be.visible')
    cy.reload()
    cy.contains('h1', 'Nova ficha').should('be.visible')
    cy.get('input').first().type('Treino offline')
    cy.contains('button', 'Continuar').click()
    cy.contains('Supino reto').should('be.visible')
  })
})
