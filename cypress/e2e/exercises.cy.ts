/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

const listPath = '/app/exercicios'
const save = () => cy.contains('button', 'Salvar exercício')
const field = () => cy.get('input[name=exerciseName]')

function openForm() {
  cy.contains('button', 'Adicionar novo exercício').click()
  cy.location('pathname').should('eq', `${listPath}/novo`)
}

function select(trigger: string, choice: string) {
  cy.contains('button', trigger).click()
  cy.get('[role=dialog]').contains('button', new RegExp(`^${choice}$`)).click()
  cy.get('[role=dialog]').should('not.exist')
}

function fill(name: string, muscle = 'Peitoral', equipment = 'Barra') {
  field().type(name)
  select('Selecionar grupo muscular', muscle)
  select('Selecionar equipamento', equipment)
  field().should('have.value', name)
}

describe('US-001 — Biblioteca e cadastro de exercícios', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((window) => new Cypress.Promise<void>((resolve, reject) => {
      const request = window.indexedDB.deleteDatabase('forge')
      request.onsuccess = () => resolve()
      request.onerror = request.onblocked = () => reject(request.error)
    }))
    cy.visit('/app')
    completeEmptyOnboarding()
    cy.visit(listPath)
  })

  it('lista o estado vazio e cadastra localmente sem aceitar campos em branco ou envio repetido', () => {
    cy.contains('Nenhum exercício cadastrado').should('be.visible')
    openForm()
    save().should('be.disabled')
    field().type('   ')
    select('Selecionar grupo muscular', 'Peitoral')
    select('Selecionar equipamento', 'Barra')
    save().should('be.disabled')
    field().clear().type('Supino reto')
    save().should('be.enabled')
    cy.get('form').then(($form) => {
      const form = $form[0]
      form.requestSubmit()
      form.requestSubmit()
    })
    cy.location('pathname').should('eq', listPath)
    cy.contains('Exercício salvo com sucesso').should('be.visible')
    cy.get('output').should('have.text', '1 exercício')
    cy.contains('button', 'Supino reto').should('contain.text', 'Peitoral · Barra').click()
    cy.contains('h1', 'Supino reto').should('be.visible')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.reload()
    cy.contains('button', 'Supino reto').should('be.visible')
    cy.get('output').should('have.text', '1 exercício')
  })

  it('busca sem acentos, combina filtros e mostra a contagem e o estado sem resultados', () => {
    openForm()
    fill('Puxada frontal', 'Costas', 'Polia')
    save().click()
    cy.location('pathname').should('eq', listPath)
    openForm()
    fill('Rosca bíceps', 'Bíceps', 'Barra')
    save().click()
    cy.get('output').should('have.text', '2 exercícios')
    cy.get('input[type=search]').type('BICEPS')
    cy.get('output').should('have.text', '1 exercício')
    cy.contains('button', 'Rosca bíceps').should('be.visible')
    cy.contains('button', 'Costas').click()
    cy.contains('Nenhum exercício encontrado').should('be.visible')
    cy.get('output').should('have.text', '0 exercícios')
    cy.contains('button', 'Limpar filtros').click()
    cy.get('output').should('have.text', '2 exercícios')
  })

  it('impede duplicatas normalizadas e preserva o formulário', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.location('pathname').should('eq', listPath)
    openForm()
    fill('  SUPÍNO  reto  ')
    save().click()
    cy.get('[role=alert]').should('contain.text', 'Já existe um exercício')
    field().should('have.value', '  SUPÍNO  reto  ')
    cy.contains('button', 'Barra').should('exist')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.get('[role=alertdialog]').contains('button', 'Descartar').click()
    cy.get('output').should('have.text', '1 exercício')
  })

  it('preserva os dados e permite tentar de novo quando o IndexedDB falha', () => {
    openForm()
    fill('Agachamento', 'Quadríceps', 'Barra')
    let restore: () => void
    cy.window().then((window) => {
      const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
      restore = () => stub.restore()
    })
    save().click()
    cy.get('[role=alert]').should('contain.text', 'Tente novamente')
    field().should('have.value', 'Agachamento')
    cy.then(() => restore())
    save().click()
    cy.contains('button', 'Agachamento').should('be.visible')
  })

  it('protege campos tanto no botão Voltar quanto no histórico do navegador', () => {
    openForm()
    field().type('Rascunho')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.get('[role=alertdialog]').contains('button', 'Continuar editando').click()
    field().should('have.value', 'Rascunho')
    cy.go('back')
    cy.get('[role=alertdialog]').contains('button', 'Descartar').click()
    cy.location('pathname').should('eq', listPath)
    cy.get('output').should('have.text', '0 exercícios')
  })
})
