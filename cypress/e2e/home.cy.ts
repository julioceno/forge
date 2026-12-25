/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

describe('Início do Forge', () => {
  it('abre o app no estado inicial e navega pela tela sem recarregar', () => {
    cy.viewport(360, 740)
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.get('h1').should('contain.text', 'Bo')
    cy.contains('h2', 'Chegou a hora de treinar').should('be.visible')
    cy.contains('button', 'Treinar agora').should('be.enabled')
    cy.get('button[aria-label="Registrar treino manualmente"]').should('be.enabled').and('have.class', 'bg-surface')
    cy.get('main').should('not.contain.text', 'Upper A')
    cy.get('button[aria-label="Abrir ajustes"]').should('not.exist')
    cy.get('#treinos').contains('button', /^Treino livre$/).should('be.enabled')
    cy.get('main button').should(($buttons) => {
      expect($buttons.toArray().filter((button) => button.textContent?.trim() === 'Treino livre')).to.have.length(1)
    })
    cy.contains('button', 'Treinar agora').parent().should('not.contain.text', 'Treino livre')

    for (const width of [320, 360, 390]) {
      cy.viewport(width, 740)
      cy.get('#treinos').contains('button', /^Treino livre$/).should(($button) => {
        const control = $button[0].getBoundingClientRect()
        const title = $button[0].parentElement!.querySelector('h2')!.getBoundingClientRect()
        expect(control.height).to.be.at.least(44)
        expect(control.left).to.be.at.least(title.right)
        expect(control.right).to.be.at.most(width)
      })
      cy.contains('button', 'Treinar agora').parent().should(($actions) => {
        const bounds = $actions[0].getBoundingClientRect()
        for (const button of $actions.find('button').toArray()) {
          const range = button.ownerDocument.createRange()
          range.selectNodeContents(button.lastChild!)
          const label = range.getBoundingClientRect()
          const control = button.getBoundingClientRect()
          expect(range.getClientRects().length).to.eq(1)
          expect(label.left).to.be.at.least(control.left)
          expect(label.right).to.be.at.most(control.right)
          expect(control.right).to.be.at.most(bounds.right + 1)
        }
      })
    }

    cy.contains('button', 'Treinar agora').click()
    cy.get('[role=dialog]').contains('Nenhuma ficha cadastrada').should('be.visible')
    cy.get('[role=dialog]').contains('button', 'Criar ficha').click()
    cy.location('pathname').should('eq', '/app/fichas/nova')
    cy.get('[role=dialog]').should('not.exist')
    cy.go('back')
    cy.location('pathname').should('eq', '/app')
    cy.get('[role=dialog]').should('not.exist')

    cy.document().then((doc) => { doc.documentElement.dataset.homeNavigationTest = 'same-document' })
    cy.get('#treinos').contains('a', 'Evolução').should('contain.text', 'Acompanhe seu progresso').click()
    cy.location('pathname').should('eq', '/app/evolucao')
    cy.location('hash').should('eq', '')
    cy.contains('h1', 'Evolução').should('be.visible')
    cy.get('[aria-label="Áreas da evolução"]').contains('button', 'Histórico').click()
    cy.contains('Nenhum treino registrado').should('be.visible')
    cy.contains('a[aria-current="page"]', 'Evolução').should('be.visible')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Início').click()
    cy.get('#treinos').contains('a', 'Meus treinos').click()
    cy.location('pathname').should('eq', '/app/exercicios')
    cy.contains('a[aria-current="page"]', 'Exercícios').should('be.visible')
    cy.get('[role=dialog]').should('not.exist')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Ajustes').click()
    cy.location('pathname').should('eq', '/app/ajustes')
    cy.contains('Backup dos dados').should('be.visible')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Início').click()
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Início').click()
    cy.get('main').should(($main) => expect($main[0].scrollTop).to.equal(0))
    cy.get('html').should('have.attr', 'data-home-navigation-test', 'same-document')
    cy.location('pathname').should('eq', '/app')
  })

  it('protege o texto da interface e preserva a seleção nos campos', () => {
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.get('h1').should('have.css', 'user-select', 'none')
    cy.get('#treinos').contains('a', 'Meus treinos').should('have.css', 'user-select', 'none')
    cy.get('#treinos').contains('a', 'Meus treinos').click()
    cy.location('pathname').should('eq', '/app/exercicios')

    cy.visit('/app/fichas/nova')
    cy.get('input').first().should('have.css', 'user-select', 'text')
    cy.get('textarea').should('have.css', 'user-select', 'text')
      .type('Treino A{selectall}Treino B').should('have.value', 'Treino B')
  })

  it('mostra a composição com exemplos somente na prévia do catálogo', () => {
    cy.visit('/design-system/inicio')
    cy.contains('Prévia com dados de exemplo').should('be.visible')
    cy.contains('h2', 'Upper A').should('be.visible')
    cy.get('button[aria-label="Abrir ajustes"]').should('not.exist')
    cy.contains('button', 'Meus treinos').click()
    cy.get('[role=dialog]').should('contain.text', 'Upper A')
    cy.get('[role=dialog] button[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('button', 'Iniciar treino').click()
    cy.get('[role=dialog]').should('contain.text', 'Esta ficha faz parte da prévia')
    cy.get('[role=dialog]').contains('7 exercícios').should('exist')
    cy.get('[role=dialog] button[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')
  })
})
