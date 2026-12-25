/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

describe('Backup offline no PWA de produção', () => {
  afterEach(() => {
    if (Cypress.browser.family !== 'chromium') return
    return Cypress.automation('remote:debugger:protocol', {
      command: 'Network.emulateNetworkConditions',
      params: { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
    })
  })

  it('restaura um backup offline, reabre o app e exporta os mesmos dados', () => {
    if (Cypress.browser.family !== 'chromium') throw new Error('Execute este teste em um navegador Chromium.')
    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onsuccess = () => resolve()
      remove.onerror = remove.onblocked = () => reject(remove.error)
      win.localStorage.clear()
    }))
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.window().then({ timeout: 15000 }, (win) => win.navigator.serviceWorker.ready)
    cy.window().should((win) => expect(win.navigator.serviceWorker.controller).not.to.equal(null))
    cy.then(() => Cypress.automation('remote:debugger:protocol', { command: 'Network.enable' }))
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Network.emulateNetworkConditions',
      params: { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 },
    }))
    cy.window().should((win) => expect(win.navigator.onLine).to.equal(false))
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Ajustes').click()
    cy.contains('Backup dos dados').click()
    cy.contains('button', 'Importar backup').should('be.enabled')
    const backup = {
      format: 'forge-backup', version: 1, createdAt: 1767225600000,
      exercises: [{ id: 'offline-exercise', name: 'Remada offline', muscle: 'Costas', equipment: 'Halteres', createdAt: 1767225600000 }],
      routines: [], history: [], bodyWeights: [], weeklyGoal: 3,
    }
    cy.get('input[type=file]').selectFile({
      contents: Cypress.Buffer.from(JSON.stringify(backup)),
      fileName: 'backup-offline.json', mimeType: 'application/json',
    }, { force: true })
    cy.contains('Arquivo válido').should('be.visible')
    cy.contains('button', 'Continuar').click()
    cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').click()
    cy.contains('Backup restaurado com sucesso.').should('be.visible')
    cy.reload()
    cy.contains('h1', 'Backup dos dados').should('be.visible')
    cy.contains('button', 'Exportar backup').should('be.enabled')
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'canShare', { configurable: true, value: () => false })
      cy.stub(win.URL, 'createObjectURL').callsFake(() => 'blob:offline-test').as('offlineFile')
      cy.stub(win.HTMLAnchorElement.prototype, 'click')
    })
    cy.contains('button', 'Exportar backup').click()
    cy.get('[role=dialog]').contains('button', 'Salvar arquivo').click()
    cy.get('@offlineFile').should('have.been.calledOnce').then((alias) => {
      const file = (alias as unknown as sinon.SinonStub).firstCall.args[0] as File
      return file.text().then((content) => {
        const saved = JSON.parse(content)
        expect(saved.exercises).to.deep.eq(backup.exercises)
        expect(saved.weeklyGoal).to.eq(3)
      })
    })
  })
})
