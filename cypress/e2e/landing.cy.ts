/// <reference types="cypress" />

describe('Landing pública do Forge', () => {
  let emulatingReducedMotion = false

  afterEach(() => {
    if (emulatingReducedMotion) {
      emulatingReducedMotion = false
      return Cypress.automation('remote:debugger:protocol', {
        command: 'Emulation.setEmulatedMedia',
        params: { features: [{ name: 'prefers-reduced-motion', value: '' }] },
      })
    }
  })

  it('apresenta o produto na raiz, preserva a viewport e não cria overflow nos tamanhos móveis', () => {
    cy.visit('/')
    cy.contains('h1', 'Que carga você usou').should('be.visible')
    cy.get('[data-forge-app]').should('not.exist')
    cy.get('meta[name=viewport]').should('have.attr', 'content').and('not.include', 'user-scalable=no')
    cy.get('img[alt="Dois celulares mostrando a tela inicial e um treino em andamento no Forge"]')
      .should('be.visible').and(($image) => expect(($image[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0))
    for (const width of [320, 390, 430, 768, 1440]) {
      cy.viewport(width, 844)
      cy.document().should((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(width + 1))
    }
  })

  it('leva os botões de instalação ao guia manual quando o navegador não fornece prompt', () => {
    cy.visit('/')
    cy.contains('header button', 'Instalar').click()
    cy.focused().should('have.attr', 'id', 'instalar-titulo')
    cy.get('#instalar').contains('h3', 'iPhone').scrollIntoView().should('be.visible')
    cy.get('ol[aria-label="Como instalar no iPhone"]').children().should('have.length', 3)
    cy.get('ol[aria-label="Como instalar no Android"]').children().should('have.length', 3)
    cy.get('#cta-final').scrollIntoView()
    cy.contains('button', 'Instalar grátis').last().click()
    cy.focused().should('have.attr', 'id', 'instalar-titulo')
    cy.location('pathname').should('eq', '/')
  })

  it('reutiliza os controles de série com estado isolado e permite marcar, desmarcar e reiniciar', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        cy.spy(win.indexedDB, 'open').as('openDatabase')
      },
    })
    cy.get('#demonstracao').scrollIntoView()
    cy.get('[role=progressbar][aria-label="Séries concluídas"]').should('have.attr', 'aria-valuenow', '1')
    for (const series of [2, 3, 4]) {
      cy.get(`button[aria-label^="Série ${series},"]`).scrollIntoView().click().should('have.attr', 'aria-pressed', 'true')
    }
    cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '4')
    cy.contains('[role=status]', 'Concluído. Boa!').should('be.visible')
    cy.get('button[aria-label^="Série 3,"]').click().should('have.attr', 'aria-pressed', 'false')
    cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '3')
    cy.contains('button', 'Reiniciar').click()
    cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '1')
    cy.get('@openDatabase').should('not.have.been.called')
  })

  it('solicita o prompt de instalação sob demanda e mantém fallback se ele for dispensado', () => {
    cy.visit('/')
    cy.get('[data-forge-landing]').should('exist')
    cy.window().then((win) => {
      const prompt = cy.stub().as('nativePrompt')
      prompt.resolves(undefined)
      const event = new win.Event('beforeinstallprompt', { cancelable: true })
      Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: 'dismissed' }) })
      win.dispatchEvent(event)
      expect(event.defaultPrevented).to.eq(true)
    })
    cy.contains('header button', 'Instalar').click()
    cy.get('@nativePrompt').should('have.been.calledOnce')
    cy.focused().should('have.attr', 'id', 'instalar-titulo')
    cy.contains('button', 'Instalar neste dispositivo').should('not.exist')
  })


  it('mantém os cartões flutuantes animados enquanto estão na tela', () => {
    cy.visit('/')
    cy.get('[data-testid="landing-float-load"]').scrollIntoView()
    for (const testId of ['landing-float-load', 'landing-float-record']) {
      cy.get(`[data-testid="${testId}"]`).then(($card) => {
        const initial = getComputedStyle($card[0]).transform
        cy.wrap($card).should(($element) => {
          expect(getComputedStyle($element[0]).transform).not.to.eq(initial)
        })
      })
    }
  })

  it('respeita movimento reduzido e mantém demonstração e instalação utilizáveis', () => {
    if (Cypress.browser.family !== 'chromium') return
    cy.then(() => {
      emulatingReducedMotion = true
      return Cypress.automation('remote:debugger:protocol', {
        command: 'Emulation.setEmulatedMedia',
        params: { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
      })
    })
    cy.visit('/')
    cy.window().should((win) => expect(win.matchMedia('(prefers-reduced-motion: reduce)').matches).to.eq(true))
    cy.get('[data-testid="landing-float-load"]').scrollIntoView().should('have.css', 'transform', 'none')
    cy.get('[data-testid="landing-float-record"]').should('have.css', 'transform', 'none')
    cy.get('#demonstracao').scrollIntoView()
    cy.get('button[aria-label^="Série 2,"]').click().should('have.attr', 'aria-pressed', 'true')
    cy.contains('button', 'Instalar grátis').last().scrollIntoView().click()
    cy.focused().should('have.attr', 'id', 'instalar-titulo')
  })

  it('abre a aplicação via SPA e mantém o endereço de lançamento do PWA', () => {
    cy.visit('/')
    cy.document().then((doc) => {
      cy.contains('a', 'Abrir no navegador').first().click()
      cy.location('pathname').should('eq', '/app')
      cy.get('[data-forge-app]').should('exist')
        cy.get('[data-forge-landing]').should('not.exist')
      cy.document().should('equal', doc)
      cy.go('back')
      cy.get('[data-forge-landing]').should('exist')
      cy.location('pathname').should('eq', '/')
    })
  })
})
