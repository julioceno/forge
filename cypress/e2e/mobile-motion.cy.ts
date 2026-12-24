/// <reference types="cypress" />

export {}
const listPath = '/app/exercicios'

describe('Navegação mobile e continuidade de estado', () => {
  let emulatingReducedMotion = false
  afterEach(() => {
    if (!emulatingReducedMotion) return
    emulatingReducedMotion = false
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Emulation.setEmulatedMedia',
      params: { features: [] },
    }))
  })
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((win) => new Cypress.Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onerror = () => reject(remove.error)
      remove.onblocked = () => reject(new Error('Banco de teste em uso'))
      remove.onsuccess = () => {
        const open = win.indexedDB.open('forge', 1)
        open.onerror = () => reject(open.error)
        open.onupgradeneeded = () => {
          const store = open.result.createObjectStore('exercises', { keyPath: 'id' })
          store.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
          for (let i = 1; i <= 24; i++) {
            store.add({ id: String(i), name: `Exercício ${i}`, normalizedName: `exercicio ${i}`, equipment: 'Barra', muscle: 'Peitoral', createdAt: i })
          }
        }
        open.onsuccess = () => { open.result.close(); resolve() }
      }
    }))
    cy.visit(listPath)
    cy.get('output').should('have.text', '24 exercícios')
  })

  it('mantém o documento, a busca e o deslocamento quando abre um detalhe e volta', () => {
    let scroll = 0
    cy.document().then((doc) => { doc.documentElement.dataset.motionTest = 'sem-reload' })
    cy.get('input[type=search]').type('Exercício')
    cy.get('#conteudo-app').scrollTo(0, 320)
    cy.get('#conteudo-app button').contains(/^Exercício 21$/).closest('button').then(($button) => {
      // Observe the exact pre-navigation scroll after Cypress has made it actionable.
      $button[0].addEventListener('click', () => {
        scroll = $button[0].closest('main')!.scrollTop
      }, { once: true, capture: true })
    }).click()
    cy.location('pathname').should('eq', `${listPath}/21`)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'forward')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.location('pathname').should('eq', listPath)
    cy.get('html').should('have.attr', 'data-motion-test', 'sem-reload')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'back')
    cy.get('input[type=search]').should('have.value', 'Exercício')
    cy.get('#conteudo-app').should(($main) => {
      expect(scroll).to.be.greaterThan(0)
      expect($main[0].scrollTop).to.be.closeTo(scroll, 3)
    })
  })

  it('volta para a biblioteca já carregada ao alternar abas e não anima a busca como rota', () => {
    cy.get('nav[aria-label="Navegação principal"]').contains('Fichas').click()
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    let flashes = 0
    let observer: MutationObserver
    cy.document().then((doc) => {
      observer = new MutationObserver((changes) => {
        for (const change of changes) {
          for (const node of Array.from(change.addedNodes)) {
            if (node instanceof doc.defaultView!.Element && node.textContent?.includes('Carregando exercícios')) flashes += 1
          }
        }
      })
      observer.observe(doc.getElementById('conteudo-app')!, { childList: true, subtree: true })
    })
    cy.get('nav[aria-label="Navegação principal"]').contains('Exercícios').click()
    cy.get('output').should('have.text', '24 exercícios')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab')
    cy.get('input[type=search]').type('21').should('have.value', '21')
    cy.get('output').should('have.text', '1 exercício')
    cy.then(() => { observer.disconnect(); expect(flashes).to.eq(0) })
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab')
    cy.get('nav[aria-label="Navegação principal"]').contains('Fichas').click()
    cy.get('nav[aria-label="Navegação principal"]').contains('Exercícios').click()
    cy.get('input[type=search]').should('have.value', '21')
    cy.get('output').should('have.text', '1 exercício')
  })

  it('usa a animação direcional de snapshots quando o navegador suporta View Transitions', () => {
    let supported = false
    let calls = 0
    const animationNames: string[] = []
    cy.document().then((doc) => {
      supported = typeof doc.startViewTransition === 'function'
      if (!supported) return
      const start = doc.startViewTransition.bind(doc)
      cy.stub(doc, 'startViewTransition').callsFake((options: Parameters<Document['startViewTransition']>[0]) => {
        calls += 1
        const transition = start(options)
        void transition.ready.then(() => {
          for (const animation of doc.getAnimations()) {
            if ('animationName' in animation) animationNames.push(String(animation.animationName))
          }
        }).catch(() => {})
        return transition
      })
    })
    cy.contains('button', 'Exercício 24').click()
    cy.location('pathname').should('eq', `${listPath}/24`)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'forward')
    cy.wrap(null).should(() => {
      if (supported) {
        expect(calls).to.be.greaterThan(0)
        expect(animationNames).to.include('forge-page-push')
      }
    })
  })

  it('respeita a preferência por movimento reduzido sem impedir navegação', () => {
    // CDP emulates the media preference itself, rather than stubbing Motion.
    // The project's CI browser is Chrome; other engines exercise the same
    // functionality in the preceding tests without the CDP-only emulation.
    if (Cypress.browser.family !== 'chromium') return
    cy.then(() => {
      emulatingReducedMotion = true
      return Cypress.automation('remote:debugger:protocol', {
        command: 'Emulation.setEmulatedMedia',
        params: { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
      })
    })
    cy.window().should((win) => expect(win.matchMedia('(prefers-reduced-motion: reduce)').matches).to.eq(true))
    let snapshots = 0
    cy.document().then((doc) => {
      if (typeof doc.startViewTransition === 'function') {
        const start = doc.startViewTransition.bind(doc)
        cy.stub(doc, 'startViewTransition').callsFake((options: Parameters<Document['startViewTransition']>[0]) => {
          snapshots += 1
          return start(options)
        })
      }
    })
    cy.contains('button', 'Exercício 24').click()
    cy.location('pathname').should('eq', `${listPath}/24`)
    cy.contains('h1', 'Exercício 24').should('be.visible')
    cy.then(() => expect(snapshots).to.eq(0))
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.location('pathname').should('eq', listPath)
  })
})
