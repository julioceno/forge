/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

const backupPath = '/app/ajustes/backup'
const date = Date.UTC(2026, 0, 2, 12)
const exampleExercise = { id: 'backup-exercise', name: 'Remada do backup', muscle: 'Costas', equipment: 'Barra', createdAt: date }
const fixture = {
  format: 'forge-backup', version: 1, createdAt: date,
  exercises: [exampleExercise],
  routines: [{ id: 'backup-routine', name: 'Ficha recuperada', createdAt: date, exercises: [{ exerciseId: 'backup-exercise', sets: 3, repsMin: 10 }] }],
  history: [{
    id: 'backup-history', name: 'Treino antigo recuperado', performedAt: date, origin: 'manual', duration: 120000,
    exercises: [{ id: 'snapshot', exerciseId: 'exercise-deleted', name: 'Exercício antigo', muscle: 'Peitoral', equipment: 'Barra',
      planned: { count: 3, reps: 10 }, sets: [{ id: 'set', reps: 10, weightKg: 15, done: true }] }],
  }],
  bodyWeights: [{ id: 'backup-weight', date: '2026-01-02', kg: 83.5 }],
  weeklyGoal: 4,
}

function database<T>(win: Cypress.AUTWindow, stores: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => () => T) {
  return new Promise<T>((resolve, reject) => {
    const request = win.indexedDB.open('forge')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction(stores, mode)
      const result = work(tx)
      tx.oncomplete = () => { db.close(); resolve(result()) }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
}

function checkCurrent() {
  cy.window().then((win) => database(win, ['exercises', 'routines', 'workoutHistory', 'bodyWeights', 'preferences'], 'readonly', (tx) => {
    const exercises = tx.objectStore('exercises').getAll()
    const routines = tx.objectStore('routines').count()
    const history = tx.objectStore('workoutHistory').count()
    const weights = tx.objectStore('bodyWeights').count()
    const goal = tx.objectStore('preferences').get('weeklyGoal')
    return () => {
      expect(exercises.result.map((item) => item.id)).to.deep.eq(['local'])
      expect(routines.result).to.eq(0)
      expect(history.result).to.eq(0)
      expect(weights.result).to.eq(0)
      expect(goal.result).to.eq(undefined)
    }
  }))
}

function choose(data: unknown) {
  cy.contains('button', 'Importar backup').should('be.enabled')
  cy.get('input[type=file]').selectFile({
    contents: Cypress.Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)),
    fileName: 'forge-teste.json', mimeType: 'application/json',
  }, { force: true })
}

function review() {
  choose(fixture)
  cy.contains('h1', 'Revisar backup').should('be.visible')
  cy.contains('Arquivo válido').should('be.visible')
  cy.contains('button', 'Continuar').click()
  cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').should('be.enabled')
}

describe('Backup local do Forge', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((win) => new Promise<void>((resolve, reject) => {
      const request = win.indexedDB.deleteDatabase('forge')
      request.onsuccess = () => resolve()
      request.onerror = request.onblocked = () => reject(request.error)
      win.localStorage.clear()
    }))
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.window().then((win) => database(win, ['exercises'], 'readwrite', (tx) => {
      tx.objectStore('exercises').add({ id: 'local', name: 'Exercício local', normalizedName: 'exercicio local', muscle: 'Peitoral', equipment: 'Barra', createdAt: date })
      win.localStorage.setItem('forge-weekly-goal', '2')
      return () => undefined
    }))
  })

  it('abre pelos Ajustes e exporta JSON local com a meta da versão antiga', () => {
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Ajustes').click()
    cy.location('pathname').should('eq', '/app/ajustes')
    cy.contains('Backup dos dados').click()
    cy.location('pathname').should('eq', backupPath)
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'canShare', { configurable: true, value: () => false })
      cy.stub(win.URL, 'createObjectURL').callsFake(() => 'blob:forge-test').as('file')
      cy.stub(win.HTMLAnchorElement.prototype, 'click').as('download')
    })
    cy.contains('button', 'Exportar backup').click()
    cy.get('[role=dialog]').contains('Backup pronto').should('be.visible')
    cy.get('[role=dialog]').contains('button', 'Salvar arquivo').click()
    cy.get('@file').should('have.been.calledOnce').then((stub) => {
      const file = (stub as unknown as sinon.SinonStub).firstCall.args[0] as File
      expect(file.name).to.match(/^forge-backup-.*\.json$/)
      return file.text().then((content) => {
        const saved = JSON.parse(content)
        expect(saved.format).to.eq('forge-backup')
        expect(saved.version).to.eq(1)
        expect(saved.exercises.map((item: { id: string }) => item.id)).to.deep.eq(['local'])
        expect(saved.weeklyGoal).to.eq(2)
      })
    })
    cy.get('@download').should('have.been.calledOnce')
    cy.get('[role=dialog]').contains('button', 'Fechar backup').click()
    cy.get('[role=dialog]').should('not.exist')
    checkCurrent()
  })

  it('valida, permite cancelar e restaura a biblioteca, fichas, histórico, peso e meta atomicamente', () => {
    cy.visit(backupPath)
    review()
    checkCurrent()
    cy.get('[role=dialog]').contains('button', 'Cancelar restauração').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('button', 'Cancelar').click()
    checkCurrent()
    review()
    cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').click()
    cy.contains('Backup restaurado com sucesso.').should('be.visible')
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('h1', 'Backup dos dados').should('be.visible')
    cy.window().then((win) => database(win, ['exercises', 'routines', 'workoutHistory', 'bodyWeights', 'preferences'], 'readonly', (tx) => {
      const exercises = tx.objectStore('exercises').getAll()
      const routines = tx.objectStore('routines').getAll()
      const history = tx.objectStore('workoutHistory').getAll()
      const weights = tx.objectStore('bodyWeights').getAll()
      const goal = tx.objectStore('preferences').get('weeklyGoal')
      return () => {
        expect(exercises.result.map((item) => item.id)).to.deep.eq(['backup-exercise'])
        expect(exercises.result[0].normalizedName).to.eq('remada do backup')
        expect(routines.result).to.deep.eq(fixture.routines)
        expect(history.result).to.deep.eq(fixture.history)
        expect(weights.result).to.deep.eq(fixture.bodyWeights)
        expect(goal.result).to.eq(4)
      }
    }))
    cy.get('button[aria-label="Voltar"]').click()
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Exercícios').click()
    cy.contains('Remada do backup').should('be.visible')
    cy.contains('Exercício local').should('not.exist')
    cy.visit('/app/evolucao/constancia')
    cy.contains('4 treinos').should('be.visible')
    cy.reload()
    cy.contains('4 treinos').should('be.visible')
  })


  it('restaura e exporta equipamentos novos junto com histórico antigo', () => {
    cy.visit(backupPath)
    const updated = {
      ...fixture,
      exercises: [{ ...exampleExercise, equipment: 'Hack squat' }],
      history: [{ ...fixture.history[0], exercises: [
        fixture.history[0].exercises[0],
        { ...fixture.history[0].exercises[0], id: 'new-snapshot', equipment: 'Mesa flexora' },
      ] }],
    }
    choose(updated)
    cy.contains('Arquivo válido').should('be.visible')
    cy.contains('button', 'Continuar').click()
    cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').click()
    cy.contains('Backup restaurado com sucesso.').should('be.visible')
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'canShare', { configurable: true, value: () => false })
      cy.stub(win.URL, 'createObjectURL').callsFake(() => 'blob:forge-test').as('exportedFile')
      cy.stub(win.HTMLAnchorElement.prototype, 'click')
    })
    cy.contains('button', 'Exportar backup').click()
    cy.get('[role=dialog]').contains('button', 'Salvar arquivo').click()
    cy.get('@exportedFile').should('have.been.calledOnce').then((stub) => {
      const file = (stub as unknown as sinon.SinonStub).firstCall.args[0] as File
      return file.text().then((content) => {
        const saved = JSON.parse(content)
        expect(saved.exercises[0].equipment).to.eq('Hack squat')
        expect(saved.history[0].exercises.map((item: { equipment: string }) => item.equipment))
          .to.deep.eq(['Barra', 'Mesa flexora'])
      })
    })
  })

  it('rejeita arquivo malformado, versão incompatível e vínculo inválido sem alterar o banco', () => {
    cy.visit(backupPath)
    choose('não é JSON')
    cy.get('[role=alert]').should('contain.text', 'JSON válido')
    checkCurrent()
    choose({ ...fixture, version: 2 })
    cy.get('[role=alert]').should('contain.text', 'versão incompatível')
    checkCurrent()
    choose({ ...fixture, exercises: [] })
    cy.get('[role=alert]').should('contain.text', 'Backup inválido')
    checkCurrent()
    cy.contains('h1', 'Backup dos dados').should('be.visible')
  })

  it('reverte todas as alterações se a gravação falhar e permite tentar novamente', () => {
    cy.visit(backupPath)
    review()
    cy.window().then((win) => {
      const add = win.IDBObjectStore.prototype.add
      cy.stub(win.IDBObjectStore.prototype, 'add').callsFake(function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore['add']>) {
        if (this.name === 'routines') throw new DOMException('Falha de teste', 'QuotaExceededError')
        return add.apply(this, args)
      }).as('failRestore')
    })
    cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').click()
    cy.get('[role=dialog] [role=alert]').should('contain.text', 'Seus dados continuam intactos.')
    checkCurrent()
    cy.get('@failRestore').then((stub) => (stub as unknown as sinon.SinonStub).restore())
    cy.get('[role=dialog]').contains('button', 'Substituir e restaurar').click()
    cy.contains('Backup restaurado com sucesso.').should('be.visible')
  })

  it('não deixa restaurar ou exportar durante um treino em andamento', () => {
    cy.visit('/app')
    cy.contains('button', /^Treino livre$/).click()
    cy.location('pathname').should('eq', '/app/treino')
    cy.visit(backupPath)
    cy.contains('Treino em andamento').should('be.visible')
    cy.contains('button', 'Exportar backup').should('be.disabled')
    cy.contains('button', 'Importar backup').should('be.disabled')
  })
})
