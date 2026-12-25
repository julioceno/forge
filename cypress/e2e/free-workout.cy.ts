/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'
import { expectMuscleIcon, muscleNames } from '../helpers/muscle-icons'

const routine = {
  id: 'push', name: 'Push A', createdAt: 1,
  exercises: [{ exerciseId: 'supino', sets: 3, repsMin: 12, weightKg: 20 }],
}

const fixture = [
  { id: 'supino', name: 'Supino', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino', createdAt: 1 },
  { id: 'remada', name: 'Remada', muscle: 'Costas', equipment: 'Halteres', normalizedName: 'remada', createdAt: 2 },
]

function button(label: string) {
  return cy.contains('button', new RegExp(`^${label}$`))
}

function seed(withRoutine: boolean) {
  cy.visit('/')
  cy.window().then((win) => new Promise<void>((resolve, reject) => {
    win.localStorage.clear()
    const remove = win.indexedDB.deleteDatabase('forge')
    remove.onerror = remove.onblocked = () => reject(remove.error)
    remove.onsuccess = () => {
      const open = win.indexedDB.open('forge', 2)
      open.onerror = () => reject(open.error)
      open.onupgradeneeded = () => {
        const exercises = open.result.createObjectStore('exercises', { keyPath: 'id' })
        exercises.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
        const routines = open.result.createObjectStore('routines', { keyPath: 'id' })
        if (withRoutine) {
          fixture.forEach((exercise) => exercises.add(exercise))
          routines.add(routine)
        }
      }
      open.onsuccess = () => { open.result.close(); resolve() }
    }
  }))
  cy.visit('/app')
  if (!withRoutine) completeEmptyOnboarding()
}

function inspectDatabase(assertions: (data: { exercises: unknown[]; routines: unknown[]; history: unknown[]; session: unknown }) => void) {
  cy.window().then((win) => new Promise<void>((resolve, reject) => {
    const open = win.indexedDB.open('forge')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(['exercises', 'routines', 'workoutHistory', 'workoutSession'])
      const exercises = tx.objectStore('exercises').getAll()
      const routines = tx.objectStore('routines').getAll()
      const history = tx.objectStore('workoutHistory').getAll()
      const session = tx.objectStore('workoutSession').get('active')
      tx.oncomplete = () => {
        db.close()
        try {
          assertions({ exercises: exercises.result, routines: routines.result, history: history.result, session: session.result })
          resolve()
        } catch (error) { reject(error) }
      }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  }))
}

describe('Treino livre', () => {
  it('começa vazio, registra séries, retoma após recarga e salva uma sessão sem alterar a ficha', () => {
    seed(true)
    cy.viewport(320, 740)
    cy.contains('h2', 'Chegou a hora de treinar').should('be.visible')
    cy.get('#treinos').contains('button', /^Treino livre$/).should('be.enabled').click()
    cy.location('pathname').should('eq', '/app/treino')
    cy.contains('h1', 'Treino livre').should('be.visible')
    cy.contains('Monte seu treino').should('be.visible')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('be.visible')

    button('Adicionar exercício').click()
    cy.get('[role="dialog"]').contains('button', 'Remada').click()
    cy.contains('h1', 'Remada').should('be.visible')
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.reload()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')

    cy.get('[aria-label="Ações do treino"]').click()
    button('Sair mantendo o treino').click()
    cy.location('pathname').should('eq', '/app')
    button('Treino livre').should('not.exist')
    button('Continuar treino').click()
    cy.contains('h1', 'Treino livre').should('be.visible')
    cy.contains('button', 'Remada').should('contain.text', 'Parcial')
    button('Adicionar exercício').click()
    cy.get('[role="dialog"]').contains('button', 'Supino').click()
    cy.contains('h1', 'Supino').should('be.visible')
    cy.get('[aria-label="Concluir série 1"]').click()

    button('Finalizar treino').click()
    button('Finalizar mesmo assim').click()
    cy.contains('Treino salvo com sucesso').should('be.visible')
    cy.contains('Treino livre').should('be.visible')
    cy.get('[aria-label="Exercícios realizados"]').should('contain.text', 'Remada').and('contain.text', 'Supino')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('not.exist')

    inspectDatabase(({ routines, exercises, history, session }) => {
      expect(routines).to.deep.equal([routine])
      expect(exercises).to.have.length(2)
      expect(history).to.have.length(1)
      expect(history[0]).to.include({ name: 'Treino livre', origin: 'session' })
      expect(history[0]).to.have.property('routineId', undefined)
      expect(session).to.equal(undefined)
    })
    cy.visit('/app/fichas/push')
    cy.get('main ol li').should('have.length', 1).and('contain.text', 'Supino')
    cy.visit('/app/historico')
    cy.contains('a', 'Treino livre').should('be.visible')
  })

  it('permite cadastrar o primeiro exercício durante um treino livre e encerrar sem criar histórico vazio', () => {
    seed(false)
    cy.contains('Chegou a hora de treinar').should('be.visible')
    cy.get('#treinos').contains('button', /^Treino livre$/).should('be.enabled').click()
    button('Adicionar exercício').click()
    cy.contains('Nenhum exercício encontrado').should('be.visible')
    button('Cadastrar novo exercício').click()
    cy.get('[role="dialog"]').find('input').type('Flexão')
    button('Selecionar grupo muscular').click()
    cy.get('[role="group"][aria-label="Grupo muscular"]').within(() => {
      for (const muscle of muscleNames) {
        cy.contains('button', new RegExp(`^${muscle}$`))
          .should(($button) => expectMuscleIcon($button, muscle))
      }
    })
    cy.get('[role="group"][aria-label="Grupo muscular"]').contains('button', /^Peitoral$/).click()
    button('Peitoral').should(($button) => expectMuscleIcon($button, 'Peitoral'))
    button('Selecionar equipamento').click()
    cy.get('[role="group"][aria-label="Equipamento"]').contains('button', /^Roda abdominal$/).click()
    button('Cadastrar e adicionar').should('be.enabled').click()
    cy.contains('h1', 'Flexão').should('be.visible')
    button('Finalizar treino').click()
    cy.contains('Encerrar treino sem séries registradas?').should('be.visible')
    button('Encerrar treino').click()
    cy.location('pathname').should('eq', '/app')
    button('Treino livre').should('be.enabled')
    inspectDatabase(({ routines, exercises, history, session }) => {
      expect(routines).to.have.length(0)
      expect(exercises).to.have.length(1)
      expect(exercises[0]).to.include({ equipment: 'Roda abdominal' })
      expect(history).to.have.length(0)
      expect(session).to.equal(undefined)
    })
  })
})
