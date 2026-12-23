/// <reference types="cypress" />

const path = '/app/fichas'
const fixture = [
  { id: 'supino', name: 'Supino reto', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino reto', createdAt: 3 },
  { id: 'remada', name: 'Remada curvada', muscle: 'Costas', equipment: 'Barra', normalizedName: 'remada curvada', createdAt: 2 },
  { id: 'agachamento', name: 'Agachamento livre', muscle: 'Quadríceps', equipment: 'Barra', normalizedName: 'agachamento livre', createdAt: 1 },
]

function open(name: string, description?: string) {
  cy.get('[aria-label="Criar ficha"]').click()
  cy.contains('button', 'Continuar').should('be.disabled')
  cy.get('input').first().type(name)
  if (description) cy.get('textarea').type(description)
  cy.contains('button', 'Continuar').click()
}

function pick(...names: string[]) {
  for (const name of names) cy.contains('button', name).click()
  cy.contains('button', `Adicionar selecionados (${names.length})`).click()
}

function row(name: string) {
  return cy.get('ol[aria-label="Ordem dos exercícios"] li').contains('p', name).closest('li')
}

describe('US-002 — Gerenciamento de fichas de treino', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.window().then((window) => new Cypress.Promise<void>((resolve, reject) => {
      const remove = window.indexedDB.deleteDatabase('forge')
      remove.onerror = () => reject(remove.error)
      remove.onblocked = () => reject(new Error('Banco de teste em uso'))
      remove.onsuccess = () => {
        const open = window.indexedDB.open('forge', 1)
        open.onerror = () => reject(open.error)
        open.onupgradeneeded = () => {
          const store = open.result.createObjectStore('exercises', { keyPath: 'id' })
          store.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
          fixture.forEach((exercise) => store.add(exercise))
        }
        open.onsuccess = () => { open.result.close(); resolve() }
      }
    }))
    cy.visit(path)
  })

  it('migra a biblioteca, filtra, adiciona, configura e preserva a ordem após recarregar', () => {
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    open('Treino Á')
    cy.get('input[type=search]').type('SUPÍNO')
    cy.contains('button', 'Supino reto').click()
    cy.get('input[type=search]').clear()
    cy.contains('button', 'Costas').click()
    cy.contains('button', 'Remada curvada').click()
    cy.contains('button', 'Adicionar selecionados (2)').click()
    row('Remada curvada').find('[aria-label="Reordenar Remada curvada"]').click()
    row('Remada curvada').find('[aria-label="Subir Remada curvada"]').click()
    cy.get('ol[aria-label="Ordem dos exercícios"] li').first().should('contain.text', 'Remada curvada')
    cy.contains('button', 'Configurar exercícios').click()
    row('Remada curvada').within(() => {
      cy.get('[aria-label="Aumentar Séries"]').click()
      cy.contains('label', 'Repetições').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).clear().type('0'))
    })
    cy.contains('button', 'Salvar ficha').should('be.disabled')
    row('Remada curvada').within(() => {
      cy.contains('label', 'Repetições').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).clear().type('8-12'))
      cy.contains('label', 'Carga (kg)').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).type('12,5'))
      cy.contains('label', 'Descanso (s)').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).type('90'))
    })
    cy.contains('button', 'Salvar ficha').click()
    cy.location('pathname').should('eq', path)
    cy.contains('Ficha criada com sucesso').should('be.visible')
    cy.reload()
    cy.get('input[type=search]').type('treino a')
    cy.contains('button', 'Treino Á').click()
    cy.get('ol[aria-label="Exercícios da ficha"] li').first().should('contain.text', 'Remada curvada')
      .and('contain.text', '4 séries · 8–12 reps · 12,5 kg · 90 s')
    cy.get('ol[aria-label="Exercícios da ficha"] li').last().should('contain.text', 'Supino reto')
  })

  it('remove da ficha, mantém a biblioteca e bloqueia o salvamento se não sobrarem exercícios', () => {
    open('Treino vazio')
    pick('Supino reto')
    cy.contains('button', 'Configurar exercícios').click()
    cy.get('[aria-label="Remover Supino reto da ficha"]').click()
    cy.contains('button', 'Salvar ficha').should('be.disabled')
    cy.contains('button', 'Adicionar exercício').click()
    cy.contains('button', 'Supino reto').should('be.enabled')
    pick('Supino reto')
    cy.contains('button', 'Salvar ficha').should('be.enabled')
  })

  it('preserva a ficha se a gravação falhar e confirma o descarte ao voltar pelo navegador', () => {
    open('Treino B')
    pick('Supino reto')
    let restore: () => void
    cy.window().then((window) => {
      const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
      restore = () => stub.restore()
    })
    cy.contains('button', 'Salvar ficha').click()
    cy.get('[role=alert]').should('contain.text', 'Seus dados continuam')
    cy.then(() => restore())
    cy.go('back')
    cy.get('[role=alertdialog]').contains('button', 'Continuar editando').click()
    cy.contains('Treino B').should('be.visible')
    cy.contains('button', 'Salvar ficha').click()
    cy.contains('Ficha criada com sucesso').should('be.visible')
    open('Ficha descartada')
    cy.go('back')
    cy.get('[role=alertdialog]').contains('button', 'Descartar').click()
    cy.location('pathname').should('eq', path)
    cy.contains('Ficha descartada').should('not.exist')
  })

  it('edita a mesma ficha e preserva o rascunho ao cancelar o descarte', () => {
    open('Treino original', 'Descrição original')
    pick('Supino reto', 'Remada curvada')
    cy.contains('button', 'Salvar ficha').click()
    cy.contains('button', 'Treino original').should('contain.text', 'Descrição original').click()
    cy.location('pathname').then((originalPath) => {
      cy.get('[aria-label="Editar ficha"]').click()
      cy.contains('h1', 'Editar ficha').should('be.visible')
      cy.contains('button', 'Salvar alterações').should('be.disabled')
      cy.get('[aria-label="Editar nome e descrição"]').click()
      cy.get('input').first().should('have.value', 'Treino original').clear().type('Treino revisado')
      cy.get('textarea').should('have.value', 'Descrição original').clear().type('Descrição revisada')
      cy.contains('button', 'Continuar').click()
      row('Supino reto').find('[aria-label="Remover Supino reto da ficha"]').click()
      cy.contains('button', 'Adicionar exercício').click()
      pick('Agachamento livre')
      row('Agachamento livre').find('[aria-label="Reordenar Agachamento livre"]').click()
      row('Agachamento livre').find('[aria-label="Subir Agachamento livre"]').click()
      row('Agachamento livre').within(() => {
        cy.get('[aria-label="Aumentar Séries"]').click()
        cy.get('[aria-label="Opções de descanso"]').click()
      })
      cy.get('[role=dialog]').contains('button', '60 segundos').click()
      cy.get('[role=dialog]').should('not.exist')
      cy.go('back')
      cy.get('[role=alertdialog]').contains('button', 'Continuar editando').click()
      cy.contains('Treino revisado').should('be.visible')
      row('Agachamento livre').find('input').last().should('have.value', '60')
      let restore: () => void
      cy.window().then((window) => {
        const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
        restore = () => stub.restore()
      })
      cy.contains('button', 'Salvar alterações').click()
      cy.get('[role=alert]').should('contain.text', 'Seus dados continuam')
      row('Agachamento livre').find('input').last().should('have.value', '60')
      cy.then(() => restore())
      cy.contains('button', 'Salvar alterações').click()
      cy.location('pathname').should('eq', path)
      cy.contains('Ficha atualizada com sucesso').should('be.visible')
      cy.reload()
      cy.contains('button', 'Treino original').should('not.exist')
      cy.contains('button', 'Treino revisado').should('contain.text', 'Descrição revisada').click()
      cy.location('pathname').should('eq', originalPath)
      cy.get('ol[aria-label="Exercícios da ficha"] li').first().should('contain.text', 'Agachamento livre')
        .and('contain.text', '4 séries · 10 reps · 60 s de descanso')
      cy.get('ol[aria-label="Exercícios da ficha"] li').last().should('contain.text', 'Remada curvada')
    })
  })

  it('confirma ou cancela a exclusão pelo menu e mantém a biblioteca disponível', () => {
    open('Ficha para excluir')
    pick('Supino reto')
    cy.contains('button', 'Salvar ficha').click()
    const menu = () => cy.get('[aria-label="Ações de Ficha para excluir"]')
    menu().click()
    cy.get('[role=menu]').contains('Excluir ficha').click()
    cy.get('[role=alertdialog]').contains('button', 'Cancelar').click()
    menu().should('have.focus').click()
    cy.get('[role=menu]').contains('Excluir ficha').click()

    let restore: () => void
    cy.window().then((window) => {
      const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
      restore = () => stub.restore()
    })
    cy.get('[role=alertdialog]').contains('button', 'Excluir').click()
    cy.get('[role=alertdialog] [role=alert]').should('contain.text', 'Não foi possível excluir a ficha')
    cy.then(() => restore())
    cy.get('[role=alertdialog]').contains('button', 'Excluir').click()
    cy.get('[role=alertdialog]').should('not.exist')
    cy.contains('Ficha excluída com sucesso').should('be.visible')
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    cy.reload()
    cy.contains('Nenhuma ficha cadastrada').should('be.visible')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Exercícios').click()
    cy.contains('button', 'Supino reto').should('be.visible')
  })
})
