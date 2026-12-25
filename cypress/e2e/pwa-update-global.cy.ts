/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

describe('Aviso global de atualização', () => {
  it('acompanha as rotas, respeita a dispensa por tela e não aparece fora do app', () => {
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.visit('/app/evolucao', {
      onBeforeLoad(win) {
        const worker = new EventTarget()
        Object.assign(worker, { postMessage: cy.stub() })
        const registration = new EventTarget()
        Object.assign(registration, { waiting: worker, installing: null, update: () => Promise.resolve() })
        const serviceWorker = new EventTarget()
        Object.assign(serviceWorker, { ready: Promise.resolve(registration) })
        Object.defineProperty(win.navigator, 'serviceWorker', { configurable: true, value: serviceWorker })
      },
    })
    cy.contains('Nova versão disponível').should('be.visible')
    cy.contains('Nova versão disponível').closest('.rounded-panel').should(($card) => {
      const header = $card[0].ownerDocument.querySelector('#ajustes')
      expect(header).not.to.equal(null)
      expect($card[0].getBoundingClientRect().top).to.be.lessThan(header!.getBoundingClientRect().bottom)
      expect(Number(getComputedStyle($card[0].parentElement!.parentElement!).zIndex)).to.be.greaterThan(10)
    })
    cy.get('#conteudo-app').should(($main) => {
      expect($main[0].getBoundingClientRect().top).to.be.lessThan(150)
    })
    cy.get('[data-forge-app] button[aria-label="Dispensar atualização"]').click()
    cy.contains('Nova versão disponível').should('not.exist')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Exercícios').click()
    cy.contains('Nova versão disponível').should('be.visible')
    cy.visit('/')
    cy.contains('Nova versão disponível').should('not.exist')
  })
})
