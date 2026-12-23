/// <reference types="cypress" />

const section = (id: string) => cy.get(`section#${id}`)
const namedButton = (text: string) => cy.contains('button', new RegExp(`^${text}$`))

describe('Rotas do Forge', () => {
  it('abre a página inicial e aceita acesso direto ao catálogo com barra final', () => {
    cy.visit('/')
    cy.get('main img[alt="Forge"]').should('be.visible')
    cy.visit('/design-system/')
    cy.get('h1').should('have.text', 'Design system')
    cy.location('pathname').should('eq', '/design-system/')
  })
})

describe('Design system do Forge', () => {
  beforeEach(() => {
    cy.visit('/design-system')
    cy.get('h1').should('have.text', 'Design system')
  })

  it('apresenta os estados de ação e conclui um toque uma vez', () => {
    section('botoes').within(() => {
      cy.get('button').first().click().should('be.disabled').and('have.attr', 'aria-busy', 'true')
      cy.get('button').first().should('be.enabled').and('contain.text', 'Iniciar treino')
      cy.get('button').eq(2).should('be.disabled').and('not.have.attr', 'aria-busy')
      cy.get('button').eq(3).should('be.disabled').and('have.attr', 'aria-busy', 'true')
    })
    cy.get('[data-cy=catalog-notice]').should('have.text', 'Ação concluída: Iniciar treino')
  })

  it('edita campos, relaciona erros e aceita carga decimal com vírgula', () => {
    section('inputs').within(() => {
      cy.get('input').first().type('Supino inclinado').should('have.value', 'Supino inclinado')
      cy.get('input[type=search]').first().type('Agachamento').should('have.value', 'Agachamento')
      cy.get('textarea').first().type('Ajustar a técnica').should('have.value', 'Ajustar a técnica')
      cy.get('input[aria-invalid=true]').first().invoke('attr', 'aria-describedby').then((id) => {
        cy.get(`[id="${id}"]`).should('contain.text', 'Informe um valor válido.')
      })
      cy.get('input[inputmode=decimal]').first().type('82,5').blur().should('have.value', '82,5')
        .and('not.have.attr', 'aria-invalid')
      cy.get('input[inputmode=numeric]').first().type('0').blur().should('have.attr', 'aria-invalid', 'true')
      cy.get('button[aria-label="Aumentar Carga (kg)"]').click()
      cy.get('output[aria-label="Carga (kg)"]').should('have.text', '82,5 kg')
      cy.get('button[aria-label="Diminuir Repetições"]').click()
      cy.get('output[aria-label="Repetições"]').should('have.text', '11 reps')
    })
  })

  it('seleciona checkbox, radio, switch, segmentos e chips', () => {
    section('selecao').within(() => {
      cy.get('[role=checkbox]').first().click().should('have.attr', 'aria-checked', 'true')
      cy.get('[role=checkbox]').last().should('be.disabled')
      cy.get('[aria-label=Equipamento] [role=radio]').first().click().should('have.attr', 'aria-checked', 'true')
      cy.get('[role=switch]').first().click().should('have.attr', 'aria-checked', 'false')
      cy.get('[role=switch]').last().should('be.disabled')
      cy.get('[aria-label="Filtrar equipamento (compacto)"]').contains('button', 'Halteres').click()
        .should('have.attr', 'aria-checked', 'true')
      cy.get('[aria-label="Filtros de exercícios"]').contains('button', 'Costas').click().should('have.attr', 'aria-pressed', 'true')
      cy.get('[aria-label="Filtros de exercícios"]').contains('button', 'Todos').should('have.attr', 'aria-pressed', 'false')
    })
  })

  it('troca navegação e abas sem recarregar e mantém a ação secundária independente', () => {
    cy.document().then((doc) => {
      section('navegacao').within(() => {
        cy.get('[aria-label="Navegação inferior"]').contains('a', 'Treinos').click().should('have.attr', 'aria-current', 'page')
        cy.get('[aria-label="Navegação inferior sem rótulos"]').contains('a', 'Ajustes').click().should('have.attr', 'aria-current', 'page')
        cy.contains('[role=tab]', 'Histórico').click().should('have.attr', 'aria-selected', 'true')
        cy.contains('[role=tab]', 'Histórico').focus()
        cy.press(Cypress.Keyboard.Keys.RIGHT)
        cy.contains('[role=tab]', 'Visão geral').should('have.attr', 'aria-selected', 'true')
      })
      cy.document().should('equal', doc)
    })
    section('cards-listas').within(() => {
      cy.get('[aria-label="Reproduzir Treino A"]').click()
      namedButton('Halteres').click().should('have.attr', 'aria-pressed', 'true')
    })
    cy.get('[data-cy=catalog-notice]').should('have.text', 'Reproduzir Treino A')
  })

  it('fecha sheets por Esc, fundo, botão, Voltar e gesto, com foco restaurado', () => {
    namedButton('Abrir ações').click()
    cy.get('[role=dialog]').should('be.visible')
    cy.focused().should('have.attr', 'aria-label', 'Fechar')
    cy.press(Cypress.Keyboard.Keys.ESC)
    cy.get('[role=dialog]').should('not.exist')
    cy.focused().should('have.text', 'Abrir ações')

    namedButton('Abrir seleção').click()
    cy.get('[data-cy=sheet-backdrop]').click(4, 4)
    cy.get('[role=dialog]').should('not.exist')
    namedButton('Abrir formulário').click()
    cy.get('[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')

    namedButton('Abrir ações').click()
    cy.go('back')
    cy.get('[role=dialog]').should('not.exist')
    cy.location('pathname').should('eq', '/design-system')

    namedButton('Abrir ações').click()
    cy.get('[data-cy=sheet-handle]').then(($handle) => {
      const handle = $handle[0]
      // Pointer capture needs an active browser pointer. This sequence isolates the drag handler.
      cy.stub(handle, 'setPointerCapture')
    })
    cy.get('[data-cy=sheet-handle]')
      .trigger('pointerdown', { eventConstructor: 'PointerEvent', pointerId: 1, isPrimary: true, button: 0, clientY: 100 })
      .trigger('pointermove', { eventConstructor: 'PointerEvent', pointerId: 1, isPrimary: true, clientY: 185, force: true })
      .trigger('pointerup', { eventConstructor: 'PointerEvent', pointerId: 1, isPrimary: true, clientY: 185, force: true })
    cy.get('[role=dialog]').should('not.exist')
  })

  it('confirma a opção e protege ajustes do formulário ao fechar', () => {
    namedButton('Abrir seleção').click()
    cy.get('[role=dialog]').within(() => {
      cy.contains('label', 'Ombros').click()
      namedButton('Confirmar').click()
    })
    cy.get('[data-cy=catalog-notice]').should('have.text', 'Grupo selecionado: Ombros')
    namedButton('Abrir seleção').click()
    cy.contains('label', 'Ombros').find('[role=radio]').should('have.attr', 'aria-checked', 'true')
    cy.get('[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')

    namedButton('Abrir formulário').click()
    cy.get('[aria-label="Aumentar Segundos"]').click()
    cy.get('output[aria-label=Segundos]').should('have.text', '31')
    cy.once('window:confirm', () => false)
    cy.get('[aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('be.visible')
    namedButton('Iniciar timer').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.get('[data-cy=catalog-notice]').should('have.text', 'Ajustes confirmados: 1 min e 31 s')
  })

  it('mantém o cabeçalho visível ao navegar pelos seis grupos', () => {
    for (const width of [390, 1440]) {
      cy.viewport(width, 844)
      for (const id of ['botoes', 'inputs', 'selecao', 'navegacao', 'cards-listas', 'bottom-sheets']) {
        cy.get(`nav[aria-label="Grupos do catálogo"] a[href="#${id}"]`).click()
        cy.location('hash').should('eq', `#${id}`)
        cy.get('h1').should(($title) => {
          expect($title[0].getBoundingClientRect().top).to.be.at.least(0)
        })
      }
    }
  })
})
