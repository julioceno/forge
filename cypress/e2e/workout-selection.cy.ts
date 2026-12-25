/// <reference types="cypress" />

export {}

function seedRoutines() {
  cy.visit('/')
  cy.window().then((win) => new Promise<void>((resolve, reject) => {
    const remove = win.indexedDB.deleteDatabase('forge')
    remove.onerror = remove.onblocked = () => reject(remove.error)
    remove.onsuccess = () => {
      const open = win.indexedDB.open('forge', 2)
      open.onerror = () => reject(open.error)
      open.onupgradeneeded = () => {
        const exercises = open.result.createObjectStore('exercises', { keyPath: 'id' })
        exercises.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
        exercises.add({ id: 'supino', name: 'Supino', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino', createdAt: 1 })
        exercises.add({ id: 'remada', name: 'Remada', muscle: 'Costas', equipment: 'Halteres', normalizedName: 'remada', createdAt: 2 })
        const routines = open.result.createObjectStore('routines', { keyPath: 'id' })
        for (let index = 1; index <= 15; index++) {
          const name = `Treino ${String(index).padStart(2, '0')}`
          const planned = index === 1 ? ['supino'] : ['remada', 'supino']
          routines.add({
            id: `routine-${index}`, name, createdAt: index,
            exercises: planned.map((exerciseId) => ({ exerciseId, sets: 3, repsMin: 12, weightKg: 20 })),
          })
        }
      }
      open.onsuccess = () => { open.result.close(); resolve() }
    }
  }))
  cy.visit('/app')
}

function checkSession(routineId?: string) {
  cy.window().then((win) => new Promise<void>((resolve, reject) => {
    const open = win.indexedDB.open('forge')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('workoutSession')
      const read = tx.objectStore('workoutSession').getAll()
      tx.oncomplete = () => {
        db.close()
        try {
          expect(read.result).to.have.length(routineId ? 1 : 0)
          if (routineId) expect(read.result[0].routineId).to.eq(routineId)
          resolve()
        } catch (error) { reject(error) }
      }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  }))
}

describe('Escolha de ficha para treinar', () => {
  beforeEach(seedRoutines)

  it('exibe fichas reais, permite rolar, cancela sem gravar e inicia apenas a ficha escolhida', () => {
    cy.viewport(320, 568)
    cy.contains('h2', 'Chegou a hora de treinar').should('be.visible')
    cy.get('main').should('not.contain.text', 'Treino 01')
    cy.contains('button', 'Treinar agora').click()
    cy.get('[role=dialog]').contains('Escolher ficha').should('be.visible')
    cy.get('[role=dialog]').contains('button', 'Treino 01').should('contain.text', '1 exercício')
    cy.get('[role=dialog]').contains('button', 'Treino 02').should('contain.text', '2 exercícios')
    cy.get('[role=dialog] ul').parent().should(($scroll) => {
      expect($scroll[0].scrollHeight).to.be.greaterThan($scroll[0].clientHeight)
    })
    cy.get('[role=dialog] ul').parent().scrollTo('bottom')
    cy.get('[role=dialog]').contains('Escolher ficha').should('be.visible')
    cy.get('[role=dialog] [aria-label=Fechar]').click()
    cy.get('[role=dialog]').should('not.exist')
    checkSession()

    cy.contains('button', 'Treinar agora').click()
    cy.get('[role=dialog]').contains('button', 'Treino 02').scrollIntoView().should('be.visible').then(($row) => {
      $row[0].click()
      $row[0].click()
    })
    cy.location('pathname').should('eq', '/app/treino')
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('h1', 'Treino 02').should('be.visible')
    checkSession('routine-2')
    cy.get('[aria-label="Ações do treino"]').click()
    cy.contains('button', 'Sair mantendo o treino').click()
    cy.contains('button', 'Continuar treino').should('be.visible')
    cy.contains('button', 'Treinar agora').should('not.exist')
    cy.contains('button', 'Continuar treino').click()
    cy.contains('h1', 'Treino 02').should('be.visible')
    checkSession('routine-2')
    cy.get('[aria-label="Ações do treino"]').click()
    cy.contains('button', 'Pausar e sair').click()
    cy.location('pathname').should('eq', '/app')
    cy.get('#treinos').should('exist')
    cy.contains('button', 'Retomar treino').should('be.visible')
    cy.contains('button', 'Treinar agora').should('not.exist')
    cy.contains('button', 'Retomar treino').click()
    cy.contains('h1', 'Treino 02').should('be.visible')
    checkSession('routine-2')
  })

  it('mostra a falha ao persistir, mantém a Home e permite escolher novamente', () => {
    cy.contains('button', 'Treinar agora').should('be.enabled')
    cy.window().then((win) => {
      const transaction = win.IDBDatabase.prototype.transaction
      cy.stub(win.IDBDatabase.prototype, 'transaction').callsFake(function (this: IDBDatabase, ...args: Parameters<IDBDatabase['transaction']>) {
        if (args[1] === 'readwrite' && Array.from(args[0]).includes('workoutSession')) {
          throw new DOMException('Falha de teste', 'QuotaExceededError')
        }
        return transaction.apply(this, args)
      }).as('transaction')
    })
    cy.contains('button', 'Treinar agora').click()
    cy.get('[role=dialog]').contains('button', 'Treino 02').click()
    cy.contains('Falha no armazenamento').should('be.visible')
    cy.location('pathname').should('eq', '/app')
    cy.get('[role=dialog]').should('not.exist')
    checkSession()
    cy.get('@transaction').then((stub) => (stub as unknown as sinon.SinonStub).restore())
    cy.contains('button', 'Treinar agora').click()
    cy.get('[role=dialog]').contains('button', 'Treino 03').click()
    cy.contains('h1', 'Treino 03').should('be.visible')
    checkSession('routine-3')
  })
})
