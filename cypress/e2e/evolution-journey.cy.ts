/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

describe('Jornada de evolução', () => {
  beforeEach(() => {
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.visit('/app/evolucao')
  })

  it('apresenta a central vazia e permite navegar pelas três abas', () => {
    cy.contains('h1', 'Evolução').should('be.visible')
    cy.get('[aria-label="Período do desempenho"]').contains('button', '7 dias').click().should('have.attr', 'aria-checked', 'true')
    cy.contains('Sem dados neste período').should('be.visible')
    cy.get('[aria-label="Áreas da evolução"]').contains('button', 'Exercícios').click()
    cy.contains('Conclua séries para acompanhar o desempenho').should('be.visible')
    cy.get('[aria-label="Áreas da evolução"]').contains('button', 'Histórico').click()
    cy.contains('Nenhum treino registrado').should('be.visible')
  })

  it('salva a meta semanal e persiste uma medição após recarregar', () => {
    cy.visit('/app/evolucao/constancia')
    cy.contains('h1', 'Constância').should('be.visible')
    cy.contains('Defina sua meta semanal').click()
    cy.get('[role=dialog] input[type=number]').clear().type('4')
    cy.get('[role=dialog]').contains('button', 'Salvar meta').click()
    cy.contains('4 treinos').should('be.visible')
    cy.visit('/app/evolucao/peso')
    cy.contains('button', 'Registrar peso').click()
    cy.get('[role=dialog] input[name=kg]').type('78,4')
    cy.get('[role=dialog]').contains('button', 'Salvar medição').click()
    cy.contains('78,4 kg').should('be.visible')
    cy.reload()
    cy.contains('78,4 kg').should('be.visible')
    cy.contains('button', 'Editar').click()
    cy.get('[role=dialog] input[name=kg]').clear().type('77,9')
    cy.get('[role=dialog]').contains('button', 'Salvar medição').click()
    cy.contains('77,9 kg').should('be.visible')
    cy.contains('button', 'Excluir').click()
    cy.contains('Registre seu peso').should('be.visible')
  })
  it('calcula volume, séries e recordes a partir de treinos concluídos', () => {
    cy.window().then(async (win) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = win.indexedDB.open('forge')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction('workoutHistory', 'readwrite')
        transaction.objectStore('workoutHistory').put({
          id: 'evolution-seed', name: 'Treino de teste', performedAt: Date.now(),
          origin: 'manual', duration: 3600000,
          exercises: [{
            id: 'snapshot-test', exerciseId: 'exercise-test', name: 'Supino de teste',
            muscle: 'Peitoral', equipment: 'Barra', planned: { count: 2, reps: 10 },
            sets: [
              { id: 'set-1', done: true, reps: 10, weightKg: 50 },
              { id: 'set-2', done: true, reps: 8, weightKg: 60 },
              { id: 'set-3', done: false, reps: 10, weightKg: 200 },
            ],
          }],
        })
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
      database.close()
    })
    cy.reload()
    cy.contains('p', '980').should('be.visible')
    cy.contains('button', 'Exercícios').click()
    cy.contains('button', 'Supino de teste').click()
    cy.contains('h1', 'Supino de teste').should('be.visible')
    cy.contains('60 kg').should('be.visible')
  })

})
