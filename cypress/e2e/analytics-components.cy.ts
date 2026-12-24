/// <reference types="cypress" />

describe('Componentes de evolução e desempenho', () => {
  beforeEach(() => {
    cy.viewport(360, 800)
    cy.visit('/design-system#graficos')
  })

  it('mostra os 17 componentes, valores extensos e os estados de meta', () => {
    cy.get('#graficos h4').filter((_, heading) => /^[A-D]\d{2} —/.test(heading.textContent ?? ''))
      .should('have.length', 17)
    cy.contains('123.456.789.012,50').should('be.visible')
    cy.contains('Um único registro').should('be.visible')
    cy.contains('Sua evolução começa aqui').should('be.visible')
    cy.contains('Falta 1 treino para atingir sua meta.').should('be.visible')
    cy.contains('Meta semanal atingida!').should('be.visible')
    cy.contains('button', 'Defina sua meta semanal').click()
    cy.get('[data-cy=catalog-notice]').should('contain.text', 'Definir meta semanal')
  })

  it('abre as séries anteriores e mantém o usuário no catálogo', () => {
    cy.contains('button', 'Último treino').click()
    cy.get('[role=dialog]').should('contain.text', 'Série 2 · 75 kg · 8 repetições')
    cy.get('button[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.focused().should('contain.text', 'Último treino')
    cy.location('pathname').should('eq', '/design-system')
  })

  it('seleciona períodos, interage com o gráfico e exibe o tooltip compartilhado', () => {
    cy.get('[aria-label="Período de análise"]').contains('button', '7 dias').click()
      .should('have.attr', 'aria-checked', 'true')
    cy.get('[aria-label="Data do tooltip"]').contains('button', '15/12').click()
    cy.contains('p', '70 kg').should('be.visible')
    cy.contains('h5', 'Um único registro').parent().parent().within(() => {
      cy.get('svg[role=application]').click('center')
      cy.contains('p', /^40 kg$/).should('be.visible')
    })
    cy.contains('h5', 'Volume semanal').parent().parent().within(() => {
      cy.get('svg[role=application]').click('center')
      cy.contains('p', /[0-9]+ séries/).should('be.visible')
    })
    cy.get('[aria-label="Séries por grupo muscular"]').within(() => {
      cy.contains('button', 'Peitoral').click().should('have.attr', 'aria-expanded', 'true')
      cy.contains('p', '16 séries').should('be.visible')
      cy.contains('button', 'Peitoral').click().should('have.attr', 'aria-expanded', 'false')
    })
  })

  it('mostra cada data do período, consulta treinos e restringe a rolagem ao heatmap', () => {
    const calendar = () => cy.get('[aria-label="Calendário de treinos"]')
    calendar().find('button').should('have.length', 90)
    calendar().find('button[aria-label$=", 0 treinos"]').first().click()
    cy.contains('0 treinos · 0 séries · 0 min').should('be.visible')
    cy.contains('button', 'Consultar treinos').should('not.exist')
    calendar().find('button[aria-label$=", 1 treino"]').first().click()
    cy.contains('button', 'Consultar treinos').click()
    cy.contains('Treino A · Peito e tríceps').should('be.visible')
    cy.get('[aria-label="Período da frequência de treino"]').contains('button', '6 meses').click()
    calendar().find('button').should('have.length', 183)
    cy.get('[aria-label="Período da frequência de treino"]').contains('button', '1 ano').click()
    calendar().find('button').should('have.length', 365)
    calendar().should(($calendar) => {
      expect($calendar[0].scrollWidth).to.be.greaterThan($calendar[0].clientWidth)
    })
    cy.get('#catalog-content').should(($main) => {
      expect($main[0].scrollWidth).to.eq($main[0].clientWidth)
    })
    calendar().scrollTo('right')
    calendar().find('button').last().click().should('have.attr', 'aria-pressed', 'true')
  })
})
