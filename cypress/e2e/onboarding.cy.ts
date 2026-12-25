/// <reference types="cypress" />

const heading = (title: string) => cy.contains('h1', title)
const progress = (step: number) => cy.get('[aria-label="Progresso das boas-vindas"]').should('have.attr', 'aria-valuenow', String(step))
const start = () => cy.contains('button', 'Começar').click()
const next = () => cy.contains('button', 'Continuar').click()
const create = () => cy.contains('button', 'Criar minha primeira ficha')

function inspectDatabase(assertions: (data: { exercises: { name: string }[]; routines: unknown[]; history: unknown[]; status: unknown }) => void) {
  cy.window().then((win) => new Promise<void>((resolve, reject) => {
    const open = win.indexedDB.open('forge')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(['exercises', 'routines', 'workoutHistory', 'preferences'])
      const exercises = tx.objectStore('exercises').getAll()
      const routines = tx.objectStore('routines').getAll()
      const history = tx.objectStore('workoutHistory').getAll()
      const status = tx.objectStore('preferences').get('onboarding')
      tx.oncomplete = () => {
        db.close()
        try { assertions({ exercises: exercises.result, routines: routines.result, history: history.result, status: status.result }); resolve() }
        catch (error) { reject(error) }
      }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  }))
}

describe('Primeiro acesso ao Forge', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const remove = win.indexedDB.deleteDatabase('forge')
      remove.onsuccess = () => resolve()
      remove.onerror = remove.onblocked = () => reject(remove.error)
      win.localStorage.clear()
    }))
  })

  it('mostra três etapas fluidas, ajusta a tela pequena e preserva a escolha ao voltar e recarregar', () => {
    cy.viewport(320, 568)
    cy.visit('/app')
    heading('Bem-vindo ao Forge').should('be.visible')
    cy.get('[aria-label="Navegação principal"]').should('not.exist')
    progress(1)
    cy.contains('button', 'Começar').should('be.visible')
    start()
    heading('Prepare sua biblioteca').should('be.visible')
    progress(2)
    cy.contains('label', 'Biblioteca pronta').find('[role=radio]').should('have.attr', 'aria-checked', 'true')
    cy.contains('label', 'Começar do zero').click()
    cy.contains('label', 'Começar do zero').find('[role=radio]').should('have.attr', 'aria-checked', 'true')
    next()
    heading('Sua primeira ficha').should('be.visible')
    progress(3)
    cy.contains('Exemplo ilustrativo').scrollIntoView().should('be.visible')
    cy.reload()
    heading('Sua primeira ficha').should('be.visible')
    cy.get('button[aria-label="Voltar"]').click()
    progress(2)
    cy.contains('label', 'Começar do zero').find('[role=radio]').should('have.attr', 'aria-checked', 'true')
    cy.get('[data-forge-onboarding] main').should(($main) => {
      expect($main[0].scrollWidth).to.be.at.most($main[0].clientWidth + 1)
    })
    cy.contains('button', 'Continuar').should('be.visible')
  })

  it('importa a biblioteca opcional uma vez, abre a criação de ficha e não inventa treinos', () => {
    cy.visit('/app')
    start()
    next()
    create().click()
    cy.location('pathname').should('eq', '/app/fichas/nova')
    heading('Nova ficha').should('be.visible')
    inspectDatabase(({ exercises, routines, history, status }) => {
      expect(exercises).to.have.length(30)
      expect(new Set(exercises.map(({ name }) => name)).size).to.eq(30)
      expect(exercises.some(({ name }) => name === 'Supino reto')).to.eq(true)
      expect(routines).to.have.length(0)
      expect(history).to.have.length(0)
      expect(status).to.eq('complete')
    })
    cy.get('input').first().type('Minha ficha')
    cy.contains('button', 'Continuar').click()
    cy.contains('Supino reto').should('be.visible')
    cy.contains('Rosca direta').should('be.visible')
    cy.reload()
    heading('Nova ficha').should('be.visible')
    cy.visit('/app/exercicios')
    cy.get('output').should('have.text', '30 exercícios')
    cy.visit('/app')
    cy.get('[data-forge-onboarding]').should('not.exist')
    inspectDatabase(({ exercises }) => expect(exercises).to.have.length(30))
  })

  it('permite explorar com dados vazios e não reabre as boas-vindas', () => {
    cy.visit('/app')
    start()
    cy.contains('label', 'Começar do zero').click()
    next()
    cy.contains('button', 'Explorar o Forge').click()
    cy.get('[aria-label="Navegação principal"]').should('be.visible')
    inspectDatabase(({ exercises, routines, history, status }) => {
      expect(exercises).to.have.length(0)
      expect(routines).to.have.length(0)
      expect(history).to.have.length(0)
      expect(status).to.eq('complete')
    })
    cy.reload()
    cy.contains('Chegou a hora de treinar').should('be.visible')
    cy.get('[data-forge-onboarding]').should('not.exist')
  })

  it('não força as boas-vindas para uma instalação antiga com exercícios', () => {
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const open = win.indexedDB.open('forge', 1)
      open.onupgradeneeded = () => {
        const store = open.result.createObjectStore('exercises', { keyPath: 'id' })
        store.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
        store.add({ id: 'old', name: 'Exercício antigo', normalizedName: 'exercicio antigo', muscle: 'Peitoral', equipment: 'Barra', createdAt: 1 })
      }
      open.onsuccess = () => { open.result.close(); resolve() }
      open.onerror = () => reject(open.error)
    }))
    cy.visit('/app/exercicios')
    cy.contains('Exercício antigo').should('be.visible')
    cy.get('[data-forge-onboarding]').should('not.exist')
    inspectDatabase(({ exercises, status }) => {
      expect(exercises).to.have.length(1)
      expect(status).to.eq('complete')
    })
  })

  it('permanece na etapa final em falha de gravação e permite tentar novamente', () => {
    cy.visit('/app')
    start()
    next()
    heading('Sua primeira ficha').should('be.visible')
    cy.window().then((win) => {
      const original = win.IDBObjectStore.prototype.add
      const stub = cy.stub(win.IDBObjectStore.prototype, 'add').callsFake(function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore['add']>) {
        const request = original.apply(this, args)
        if (this.name === 'exercises') this.transaction.abort()
        return request
      })
      create().click()
      cy.get('[role=alert]').should('contain.text', 'Não foi possível concluir')
      progress(3)
      cy.location('pathname').should('eq', '/app')
      cy.then(() => stub.restore())
    })
    inspectDatabase(({ exercises, routines, history, status }) => {
      expect(exercises).to.have.length(0)
      expect(routines).to.have.length(0)
      expect(history).to.have.length(0)
      expect(status).to.deep.eq({ step: 3, choice: 'starter' })
    })
    create().click()
    heading('Nova ficha').should('be.visible')
    inspectDatabase(({ exercises, status }) => {
      expect(exercises).to.have.length(30)
      expect(status).to.eq('complete')
    })
  })

  it('respeita movimento reduzido sem perder as etapas', () => {
    if (Cypress.browser.family !== 'chromium') return
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Emulation.setEmulatedMedia',
      params: { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
    }))
    cy.visit('/app')
    cy.window().should((win) => expect(win.matchMedia('(prefers-reduced-motion: reduce)').matches).to.eq(true))
    start()
    heading('Prepare sua biblioteca').should('be.visible')
    next()
    heading('Sua primeira ficha').should('be.visible')
    cy.contains('button', 'Explorar o Forge').click()
    cy.get('[aria-label="Navegação principal"]').should('be.visible')
    cy.then(() => Cypress.automation('remote:debugger:protocol', {
      command: 'Emulation.setEmulatedMedia',
      params: { features: [{ name: 'prefers-reduced-motion', value: '' }] },
    }))
  })
})
