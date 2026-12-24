/// <reference types="cypress" />

describe('Aviso de atualização', () => {
  it('apresenta ações em linhas próprias e permite dispensar no catálogo', () => {
    cy.visit('/design-system#estados-interface')
    cy.contains('Nova versão disponível').closest('.rounded-panel').within(() => {
      cy.get('button[aria-label="Dispensar atualização"]').should('be.visible')
      cy.contains('button', 'Atualizar').should('be.visible').then(($button) => {
        const card = $button.closest('div.rounded-panel')[0].getBoundingClientRect()
        const button = $button[0].getBoundingClientRect()
        expect(button.width).to.be.greaterThan(card.width - 40)
      })
    })
    cy.get('button[aria-label="Dispensar atualização"]').click()
    cy.contains('Nova versão disponível').should('not.exist')
    cy.contains('button', 'Mostrar aviso').click()
    cy.contains('Nova versão disponível').should('be.visible')
    cy.contains('button', 'Atualizar').click()
    cy.contains('Forge atualizado').should('be.visible')
  })
})
