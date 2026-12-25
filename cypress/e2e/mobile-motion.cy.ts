/// <reference types="cypress" />

export {}
const listPath = '/app/exercicios'

function seedExerciseLibrary() {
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
}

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
    seedExerciseLibrary()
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
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab-back')
    cy.get('input[type=search]').type('21').should('have.value', '21')
    cy.get('output').should('have.text', '1 exercício')
    cy.then(() => { observer.disconnect(); expect(flashes).to.eq(0) })
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab-back')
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

  it('desliza as abas na ordem da barra sem mover ou remontar o shell', () => {
    let supported = false
    let finished = 0
    let header: HTMLElement
    let nav: HTMLElement
    let top = 0
    const animationsByDirection = new Map<string, string[]>()
    cy.document().then((doc) => {
      doc.documentElement.dataset.motionTest = 'sem-reload'
      header = doc.querySelector<HTMLElement>('#ajustes')!
      nav = doc.querySelector<HTMLElement>('[data-forge-bottom-nav]')!
      top = nav.getBoundingClientRect().top
      supported = typeof doc.startViewTransition === 'function'
      if (!supported) return
      const start = doc.startViewTransition.bind(doc)
      cy.stub(doc, 'startViewTransition').callsFake((options: Parameters<Document['startViewTransition']>[0]) => {
        const transition = start(options)
        void transition.ready.then(() => {
          const direction = doc.documentElement.dataset.forgeNavigation!
          const names = doc.getAnimations()
            .filter((animation): animation is CSSAnimation => 'animationName' in animation)
            .map((animation) => animation.animationName)
          animationsByDirection.set(direction, names)
        }).catch(() => {})
        void transition.finished.then(() => { finished += 1 }, () => { finished += 1 })
        return transition
      })
    })
    // Skipping a tab also uses the bar order, not the history-stack direction.
    cy.get('[data-forge-bottom-nav]').contains('Evolução').click()
    cy.location('pathname').should('eq', '/app/evolucao')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab-forward')
    cy.wrap(null).should(() => {
      if (supported) {
        expect(animationsByDirection.get('tab-forward')).to.include.members(['forge-tab-exit-left', 'forge-tab-enter-right'])
        expect(finished).to.eq(1)
      }
    })
    cy.get('[data-forge-bottom-nav]').contains('Exercícios').click()
    cy.location('pathname').should('eq', listPath)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab-back')
    cy.wrap(null).should(() => {
      if (supported) {
        expect(animationsByDirection.get('tab-back')).to.include.members(['forge-tab-exit-right', 'forge-tab-enter-left'])
        expect(finished).to.eq(2)
      }
    })
    cy.get('html').should('have.attr', 'data-motion-test', 'sem-reload')
    cy.get('#ajustes').should(($header) => expect($header[0]).to.eq(header))
    cy.get('[data-forge-bottom-nav]').should(($nav) => {
      expect($nav[0]).to.eq(nav)
      expect($nav[0].getBoundingClientRect().top).to.be.closeTo(top, 1)
    })
  })

  it('permite trocar de aba rapidamente e mantém a última seleção', () => {
    cy.get('input[type=search]').type('21').should('have.value', '21')
    cy.get('[data-forge-bottom-nav]').contains('Fichas').click()
    cy.location('pathname').should('eq', '/app/fichas')
    cy.get('[data-forge-bottom-nav]').then(($nav) => {
      // Real click handlers in a burst, without Cypress waiting for animations.
      for (const path of ['/app', '/app/ajustes', '/app/exercicios']) {
        $nav[0].querySelector<HTMLAnchorElement>(`a[href="${path}"]`)!.click()
      }
    })
    cy.location('pathname').should('eq', listPath)
    cy.get('[data-forge-bottom-nav] a[aria-current=page]').should('contain.text', 'Exercícios')
    cy.get('input[type=search]').should('have.value', '21')
    cy.get('output').should('have.text', '1 exercício')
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
    cy.get('[data-forge-bottom-nav]').contains('Fichas').click()
    cy.location('pathname').should('eq', '/app/fichas')
    cy.then(() => expect(snapshots).to.eq(0))
  })
})

describe('Histórico nativo do iOS e botão Voltar do Forge', () => {
  const ios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
  const path = '/app/exercicios'

  beforeEach(() => {
    seedExerciseLibrary()
    cy.visit(path, {
      onBeforeLoad(win) {
        Object.defineProperty(win.navigator, 'userAgent', { configurable: true, value: ios })
      },
    })
    cy.get('output').should('have.text', '24 exercícios')
    cy.get('input[type=search]').should('be.visible')
  })

  it('não repete o snapshot nem o fade ao voltar pelo histórico, mas anima o botão interno', () => {
    const snapshots: string[] = []
    const fades: string[] = []
    const animationNames: string[] = []
    let finished = 0
    let supportsSnapshots = false
    cy.document().then((doc) => {
      supportsSnapshots = typeof doc.startViewTransition === 'function'
      if (supportsSnapshots) {
        const start = doc.startViewTransition.bind(doc)
        cy.stub(doc, 'startViewTransition').callsFake((options: Parameters<Document['startViewTransition']>[0]) => {
          snapshots.push(doc.location.pathname)
          const transition = start(options)
          void transition.ready.then(() => {
            for (const animation of doc.getAnimations()) {
              if ('animationName' in animation) animationNames.push(String(animation.animationName))
            }
          }).catch(() => {})
          void transition.finished.then(() => { finished += 1 }, () => { finished += 1 })
          return transition
        })
      }
      const main = doc.getElementById('conteudo-app')!
      const animate = main.animate.bind(main)
      cy.stub(main, 'animate').callsFake((...args: Parameters<Element['animate']>) => {
        fades.push(doc.location.pathname)
        return animate(...args)
      })
    })
    cy.get('input[type=search]').type('24')
    cy.contains('button', 'Exercício 24').click()
    cy.location('pathname').should('eq', `${path}/24`)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'forward')
    // Wait for the explicit push's snapshot before counting the POP.
    cy.wrap(null).should(() => {
      if (supportsSnapshots) expect(finished).to.be.greaterThan(0)
    })
    let beforeSnapshots = 0
    let beforeFades = 0
    cy.then(() => {
      if (supportsSnapshots) expect(snapshots.length).to.be.greaterThan(0)
      beforeSnapshots = snapshots.length
      beforeFades = fades.length
    })
    cy.go('back')
    cy.location('pathname').should('eq', path)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'native')
    cy.get('input[type=search]').should('have.value', '24')
    cy.then(() => {
      expect(snapshots.length).to.eq(beforeSnapshots)
      expect(fades.length).to.eq(beforeFades)
    })
    cy.contains('button', 'Exercício 24').click()
    cy.location('pathname').should('eq', `${path}/24`)
    cy.wrap(null).should(() => {
      if (supportsSnapshots) expect(finished).to.eq(beforeSnapshots + 1)
    })
    cy.then(() => {
      beforeSnapshots = snapshots.length
      beforeFades = fades.length
    })
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.location('pathname').should('eq', path)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'back')
    cy.wrap(null).should(() => {
      if (supportsSnapshots) {
        expect(snapshots.length).to.eq(beforeSnapshots + 1)
        expect(animationNames).to.include('forge-page-pop')
      } else expect(fades.length).to.eq(beforeFades + 1)
    })
    cy.get('input[type=search]').should('have.value', '24')
  })

  it('preserva o formulário bloqueado e não reaproveita intenção de um botão cancelado', () => {
    cy.contains('button', 'Adicionar novo exercício').click()
    cy.get('input[name=exerciseName]').type('Rascunho')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.get('[role=alertdialog]').should('be.visible').contains('button', 'Continuar editando').click()
    cy.location('pathname').should('eq', `${path}/novo`)
    cy.get('input[name=exerciseName]').should('have.value', 'Rascunho')
    cy.go('back')
    cy.get('[role=alertdialog]').should('be.visible').contains('button', 'Descartar').click()
    cy.location('pathname').should('eq', path)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'native')
    cy.get('output').should('have.text', '24 exercícios')
  })

  it('não anima o retorno nativo entre abas, mesmo com snapshots anteriores', () => {
    let supported = false
    let snapshots = 0
    let finished = 0
    cy.document().then((doc) => {
      supported = typeof doc.startViewTransition === 'function'
      if (!supported) return
      const start = doc.startViewTransition.bind(doc)
      cy.stub(doc, 'startViewTransition').callsFake((options: Parameters<Document['startViewTransition']>[0]) => {
        snapshots += 1
        const transition = start(options)
        void transition.finished.then(() => { finished += 1 }, () => { finished += 1 })
        return transition
      })
    })
    cy.get('nav[aria-label="Navegação principal"]').contains('Fichas').click()
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'tab-forward')
    cy.wrap(null).should(() => {
      if (supported) expect(finished).to.eq(1)
    })
    cy.go('back')
    cy.location('pathname').should('eq', path)
    cy.get('html').should('have.attr', 'data-forge-navigation', 'native')
    cy.get('output').should('have.text', '24 exercícios')
    cy.go('forward')
    cy.location('pathname').should('eq', '/app/fichas')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'native')
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    cy.then(() => expect(snapshots).to.eq(supported ? 1 : 0))
  })

  it('mantém treino livre e séries registradas ao voltar pelo histórico do iPhone', () => {
    cy.get('nav[aria-label="Navegação principal"]').contains('Início').click()
    cy.contains('button', /^Treino livre$/).should('be.enabled').click()
    cy.contains('h1', 'Treino livre').should('be.visible')
    cy.contains('button', 'Adicionar exercício').click()
    cy.get('[role=dialog]').contains('button', 'Exercício 24').click()
    cy.contains('h1', 'Exercício 24').should('be.visible')
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.go('back')
    cy.location('pathname').should('eq', '/app/treino')
    cy.get('html').should('have.attr', 'data-forge-navigation', 'native')
    cy.contains('button', 'Exercício 24').should('contain.text', 'Parcial')
    cy.go('back')
    cy.location('pathname').should('eq', '/app')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('be.visible')
    cy.contains('button', 'Continuar treino').click()
    cy.contains('button', 'Exercício 24').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
  })
})
