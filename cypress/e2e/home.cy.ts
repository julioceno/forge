/// <reference types="cypress" />

describe('Início do Forge', () => {
  it('abre o app no estado inicial e navega pela tela sem recarregar', () => {
    cy.viewport(360, 740)
    cy.visit('/app')
    cy.get('h1').should('contain.text', 'Bo')
    cy.contains('h2', 'Nenhuma ficha disponível').should('be.visible')
    cy.contains('button', 'Iniciar treino').should('be.disabled')
    cy.get('main').should('not.contain.text', 'Upper A')

    cy.document().then((document) => {
      cy.get('[aria-label="Navegação principal"]').contains('a', 'Evolução').click()
      cy.get('main').should(($main) => expect($main[0].scrollTop).to.be.greaterThan(0))
      cy.contains('button', 'Meus treinos').click()
      cy.get('[role=dialog]').should('contain.text', 'Suas fichas aparecerão aqui')
      cy.get('[role=dialog] button[aria-label=Fechar]').click()
      cy.get('[role=dialog]').should('not.exist')
      cy.contains('button', 'Ver tudo').click()
      cy.get('[role=dialog]').should('contain.text', 'Seu histórico aparecerá aqui')
      cy.go('back')
      cy.get('[role=dialog]').should('not.exist')
      cy.focused().should('have.text', 'Ver tudo')
      cy.get('[aria-label="Navegação principal"]').contains('a', 'Início').click()
      cy.get('main').should(($main) => expect($main[0].scrollTop).to.equal(0))
      cy.document().should('equal', document)
      cy.location('pathname').should('eq', '/app')
    })
  })

  it('mostra a composição com exemplos somente na prévia do catálogo', () => {
    cy.visit('/design-system/inicio')
    cy.contains('Prévia com dados de exemplo').should('be.visible')
    cy.contains('h2', 'Upper A').should('be.visible')
    cy.contains('button', 'Iniciar treino').click()
    cy.get('[role=dialog]').should('contain.text', 'Esta ficha faz parte da prévia')
    cy.get('[role=dialog]').contains('7 exercícios').should('exist')
    cy.get('[role=dialog] button[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')
  })
})
