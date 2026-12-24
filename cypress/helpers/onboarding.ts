/// <reference types="cypress" />

/** Existing journey tests start with an initialized, empty application. */
export function completeEmptyOnboarding() {
  cy.get('[data-forge-app]').then(($app) => {
    if (!$app.is('[data-forge-onboarding]')) return
    cy.contains('button', 'Começar').click()
    cy.contains('label', 'Começar do zero').click()
    cy.contains('button', 'Continuar').click()
    cy.contains('button', 'Explorar o Forge').click()
    cy.get('[aria-label="Navegação principal"]').should('be.visible')
  })
}
