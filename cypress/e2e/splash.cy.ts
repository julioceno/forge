/// <reference types="cypress" />

import { desktop, emulateLaunch, holdDatabaseRead, iphone, splash } from '../helpers/installed-phone'
import { completeEmptyOnboarding } from '../helpers/onboarding'

const player = '**/src/app/splash/splash-animation.tsx*'

function gate() {
  let release!: () => void
  const pending = new Promise<void>((resolve) => { release = resolve })
  return { release, pending }
}

describe('Splash na inicialização do documento', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onsuccess = () => resolve()
      remove.onerror = remove.onblocked = () => reject(remove.error)
    }))
  })

  it('espera o fim do Lottie quando as boas-vindas já estão prontas', () => {
    const load = gate()
    cy.intercept(player, (request) => load.pending.then(() => request.continue()))
    cy.visit('/app', { onBeforeLoad: (win) => emulateLaunch(win) })
    cy.contains('h1', 'Bem-vindo ao Forge').closest('[inert]').should('exist')
    cy.get(splash).should('have.attr', 'data-playback', 'pending')
      .and('have.css', 'background-color', 'rgb(11, 11, 11)')
    const phases: (string | null)[] = []
    cy.get(splash).then(($overlay) => {
      const overlay = $overlay[0]
      const observer = new MutationObserver(() => phases.push(overlay.getAttribute('data-playback')))
      observer.observe(overlay, { attributeFilter: ['data-playback'] })
    })
    cy.then(load.release)
    cy.get(splash).should('have.attr', 'data-playback', 'playing').find('svg').should('have.length', 1)
    cy.get(splash).should('not.exist')
    cy.then(() => expect(phases).to.deep.equal(['playing', 'complete']))
    cy.focused().should('match', 'h1').and('have.text', 'Bem-vindo ao Forge')
  })

  it('em iPhone standalone preserva o frame final até a leitura inicial terminar', () => {
    const read = gate()
    cy.visit('/app', {
      onBeforeLoad(win) {
        emulateLaunch(win, { userAgent: iphone, standalone: false, iosStandalone: true })
        holdDatabaseRead(win, read.pending)
      },
    })
    cy.get(splash).should('have.attr', 'data-playback', 'playing')
    cy.get(splash).should('have.attr', 'data-playback', 'complete').find('svg').should(($svg) => {
      const bounds = $svg[0].getBoundingClientRect()
      const viewport = $svg[0].closest(splash)!.getBoundingClientRect()
      expect(bounds.width).to.equal(240)
      expect(bounds.height).to.equal(240)
      expect(bounds.x + bounds.width / 2).to.be.closeTo(viewport.width / 2, 1)
      expect(bounds.y + bounds.height / 2).to.be.closeTo(viewport.height / 2, 1)
      expect($svg.find('path')).to.have.length(2)
      expect($svg.find('[opacity="0"]')).to.have.length(0)
    })
    cy.contains('h1', 'Bem-vindo ao Forge').should('not.exist')
    cy.get(splash).should('have.attr', 'data-playback', 'complete')
    cy.then(read.release)
    cy.get(splash).should('not.exist')
    cy.contains('h1', 'Bem-vindo ao Forge').should('be.visible')
  })

  for (const { name, path, settings, heading } of [
    { name: 'landing instalada', path: '/', settings: {}, heading: 'Que carga você usou' },
    { name: 'rota inválida', path: '/app/inexistente', settings: {}, heading: 'Que carga você usou' },
    { name: 'navegador mobile', path: '/app', settings: { standalone: false }, heading: 'Bem-vindo ao Forge' },
    { name: 'navegador desktop', path: '/app', settings: { userAgent: desktop, standalone: false }, heading: 'Bem-vindo ao Forge' },
    { name: 'PWA desktop', path: '/app', settings: { userAgent: desktop }, heading: 'Bem-vindo ao Forge' },
  ]) {
    it(`não monta a splash nem solicita o player em ${name}`, () => {
      cy.intercept(player).as('player')
      cy.visit(path, { onBeforeLoad: (win) => emulateLaunch(win, settings) })
      cy.contains('h1', heading).should('be.visible')
      cy.get(splash).should('not.exist')
      cy.get('@player.all').should('have.length', 0)
    })
  }

  it('não repete ao voltar do background, trocar abas, navegar ou abrir sheet', () => {
    cy.visit('/app', { onBeforeLoad: (win) => emulateLaunch(win) })
    cy.get(splash).should('have.attr', 'data-playback', 'playing')
    cy.get(splash).should('not.exist')
    completeEmptyOnboarding()

    let appeared = false
    cy.window().then((win) => {
      const observer = new win.MutationObserver((records) => {
        appeared ||= records.some((record) => Array.from(record.addedNodes).some((node) =>
          node instanceof win.Element && (node.matches(splash) || Boolean(node.querySelector(splash))),
        ))
      })
      observer.observe(win.document.body, { childList: true, subtree: true })
      Object.defineProperty(win.document, 'visibilityState', { configurable: true, value: 'hidden' })
      win.document.dispatchEvent(new win.Event('visibilitychange'))
      Object.defineProperty(win.document, 'visibilityState', { configurable: true, value: 'visible' })
      win.document.dispatchEvent(new win.Event('visibilitychange'))
      win.dispatchEvent(new win.Event('focus'))
      win.dispatchEvent(new win.PageTransitionEvent('pageshow', { persisted: true }))
    })
    cy.get('[aria-label="Navegação principal"]').contains('Exercícios').click()
    cy.location('pathname').should('eq', '/app/exercicios')
    cy.get('[aria-label="Navegação principal"]').contains('Início').click()
    cy.contains('button', 'Treinar agora').click()
    cy.get('[role="dialog"]').should('be.visible')
    cy.then(() => expect(appeared).to.equal(false))

    cy.visit('/app', { onBeforeLoad: (win) => emulateLaunch(win) })
    cy.get(splash).should('have.attr', 'data-playback', 'playing')
    cy.get(splash).should('not.exist')
    cy.get('[aria-label="Navegação principal"]').should('be.visible')
  })

  it('exibe somente o símbolo estático com redução de movimento', () => {
    const read = gate()
    cy.intercept(player).as('player')
    cy.visit('/app', {
      onBeforeLoad(win) {
        emulateLaunch(win, { reduced: true })
        holdDatabaseRead(win, read.pending)
      },
    })
    cy.get(splash).should('have.attr', 'data-playback', 'static').find('img').should('be.visible')
    cy.get(splash).find('svg').should('not.exist')
    cy.get('@player.all').should('have.length', 0)
    cy.then(read.release)
    cy.get(splash).should('not.exist')
    cy.contains('h1', 'Bem-vindo ao Forge').should('be.visible')
  })

  it('mantém o símbolo estático se o Lottie falhar durante a renderização de um frame', () => {
    const read = gate()
    cy.visit('/app', {
      onBeforeLoad(win) {
        emulateLaunch(win)
        holdDatabaseRead(win, read.pending)
        const setAttribute = win.Element.prototype.setAttribute
        const stub = Cypress.sinon.stub(win.Element.prototype, 'setAttribute').callsFake(function (
          this: Element, name, value,
        ) {
          if (name === 'transform' && this.closest(`${splash}[data-playback="playing"] svg`)) {
            stub.restore()
            throw new Error('Falha de renderização simulada no SVG')
          }
          setAttribute.call(this, name, value)
        })
      },
    })
    cy.get(splash).should('have.attr', 'data-playback', 'static').find('img').should('be.visible')
    cy.then(read.release)
    cy.get(splash).should('not.exist')
    cy.contains('h1', 'Bem-vindo ao Forge').should('be.visible')
  })

  it('mantém a versão estática se o módulo do player não carregar', () => {
    const read = gate()
    cy.intercept(player, { forceNetworkError: true }).as('player')
    cy.visit('/app', {
      onBeforeLoad(win) {
        emulateLaunch(win)
        holdDatabaseRead(win, read.pending)
      },
    })
    cy.wait('@player')
    cy.get(splash).should('have.attr', 'data-playback', 'static').find('img').should('be.visible')
    cy.then(read.release)
    cy.get(splash).should('not.exist')
    cy.contains('h1', 'Bem-vindo ao Forge').should('be.visible')
  })
})
