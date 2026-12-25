/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'
import { expectMuscleIcon, muscleNames } from '../helpers/muscle-icons'

const listPath = '/app/exercicios'
const save = () => cy.contains('button', 'Salvar exercício')
const field = () => cy.get('input[name=exerciseName]')

function openForm() {
  cy.contains('button', 'Adicionar novo exercício').click()
  cy.location('pathname').should('eq', `${listPath}/novo`)
}

function openActions() {
  cy.get('[aria-label="Ações do exercício"]').click()
  cy.get('[role=dialog]').should('contain', 'Ações do exercício')
}

function openEdit() {
  openActions()
  cy.get('[role=dialog]').contains('button', 'Editar exercício').click()
  cy.get('[role=dialog]').should('not.exist')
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

  it('mostra os ícones dos grupos no cadastro e o ícone salvo na edição', () => {
    openForm()
    cy.contains('p', 'Grupo muscular').parent().find('button').first()
      .should(($button) => expectMuscleIcon($button, 'Outros'))
    cy.contains('button', 'Selecionar grupo muscular').click()
    cy.get('[role=group][aria-label="Grupo muscular"]').within(() => {
      for (const muscle of muscleNames) {
        cy.contains('button', new RegExp(`^${muscle}$`))
          .should(($button) => expectMuscleIcon($button, muscle))
      }
      cy.contains('button', /^Bíceps$/).click()
    })
    cy.contains('button', /^Bíceps$/)
      .should(($button) => expectMuscleIcon($button, 'Bíceps'))
    select('Selecionar equipamento', 'Barra')
    field().type('Rosca direta').should('have.value', 'Rosca direta')
    save().click()
    cy.contains('button', 'Rosca direta').click()
    openEdit()
    cy.contains('button', /^Bíceps$/)
      .should(($button) => expectMuscleIcon($button, 'Bíceps'))
  })


  it('mostra os 22 equipamentos, permite rolar e preserva a seleção ao editar', () => {
    cy.viewport(320, 740)
    openForm()
    cy.contains('button', 'Selecionar equipamento').click()
    const options = ['Barra', 'Halteres', 'Máquina', 'Polia', 'Banco', 'Kettlebell', 'Elástico', 'Peso corporal',
      'Smith', 'Barra fixa', 'Anilhas', 'Roda abdominal', 'Step / caixa', 'Leg press',
      'Cadeira extensora / flexora', 'Banco Scott', 'Hack squat', 'Cadeira abdutora / adutora',
      'Voador', 'Mesa flexora', 'Máquina de panturrilha', 'Outros']
    const files = ['barra', null, 'maquina', 'polia', 'banco', 'kettlebell', 'elastico', 'peso-corporal',
      'smith', 'barra-fixa', 'anilhas', 'roda-abdominal', 'step-caixa', 'leg-press',
      'cadeira-extensora-flexora', 'banco-scott', 'hack-squat', 'cadeira-abdutora-adutora',
      'voador', 'mesa-flexora', 'maquina-panturrilha', null]
    cy.get('[role=group][aria-label="Equipamento"]').within(() => {
      cy.get('button').should('have.length', 22).each(($button, index) => {
        expect($button.text().trim()).to.eq(options[index])
        const icon = $button.find('svg').first()
        if (files[index]) expect(icon.find('use').attr('href')).to.contain('/icons/equipment/' + files[index] + '.svg')
        else expect(icon).to.have.class(index === 1 ? 'lucide-dumbbell' : 'lucide-circle-dot')
      })
      cy.contains('button', /^Outros$/).scrollIntoView().should('be.visible')
      cy.contains('button', /^Smith$/).click()
    })
    select('Selecionar grupo muscular', 'Quadríceps')
    field().type('Agachamento Smith').should('have.value', 'Agachamento Smith')
    save().click()
    cy.reload()
    cy.contains('button', 'Agachamento Smith').should('contain.text', 'Smith').click()
    openEdit()
    cy.contains('button', /^Smith$/).find('use').should('have.attr', 'href').and('include', '/smith.svg')
    select('Smith', 'Leg press')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('dd', 'Leg press').should('be.visible')
    cy.reload()
    cy.contains('dd', 'Leg press').should('be.visible')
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

  it('oculta a exclusão no detalhe, mantém o histórico de navegação e exige confirmação separada', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.contains('button', 'Supino reto').click()
    cy.location('pathname').as('detailsPath', { type: 'static' })
    cy.contains('button', /^Excluir exercício$/).should('not.exist')
    openActions()
    cy.go('back')
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('h1', 'Supino reto').should('be.visible')
    cy.get('[aria-label="Ações do exercício"]').should('be.focused')

    openActions()
    cy.get('[role=dialog]').contains('button', 'Excluir exercício').click()
    cy.contains('[role=dialog]', 'Excluir exercício?').should('be.visible')
    cy.get('[role=dialog]').should('have.length', 1)
    cy.get('[role=dialog]').should('contain', 'Seus treinos anteriores serão preservados.')
    cy.get('[role=dialog]').contains('button', 'Cancelar').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.get('[aria-label="Ações do exercício"]').should('be.focused')
    cy.get<string>('@detailsPath').then((path) => {
      cy.location('pathname').should('eq', path)
    })

    openActions()
    cy.get('[role=dialog]').contains('button', 'Excluir exercício').click()
    cy.contains('[role=dialog]', 'Excluir exercício?').should('be.visible')
    cy.get('[role=dialog]').contains('button', /^Excluir exercício$/).click()
    cy.location('pathname').should('eq', listPath)
    cy.get('[role=dialog]').should('not.exist')
    cy.get('output').should('have.text', '0 exercícios')
    cy.reload()
    cy.get('output').should('have.text', '0 exercícios')
  })

  it('preserva a confirmação após falha e bloqueia fechamento e repetição enquanto exclui', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.contains('button', 'Supino reto').click()
    cy.location('pathname').as('detailsPath', { type: 'static' })
    openActions()
    cy.get('[role=dialog]').contains('button', 'Excluir exercício').click()
    cy.contains('[role=dialog]', 'Excluir exercício?').should('be.visible')

    cy.window().then((win) => {
      cy.stub(win.indexedDB, 'open').as('failedOpen').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
    })
    cy.get('[role=dialog]').contains('button', /^Excluir exercício$/).click()
    cy.get('[role=dialog] [role=alert]').should('contain.text', 'Não foi possível excluir o exercício.')
    cy.get('[role=dialog]').contains('button', 'Cancelar').should('be.enabled')
    cy.get<string>('@detailsPath').then((path) => cy.location('pathname').should('eq', path))
    cy.get('@failedOpen').then((stub) => (stub as unknown as sinon.SinonStub).restore())

    let release: (() => void) | undefined
    cy.window().then((win) => {
      const open = win.indexedDB.open.bind(win.indexedDB)
      // Hold the real database open result until the pending UI has been checked.
      cy.stub(win.indexedDB, 'open').callsFake((...args: Parameters<IDBFactory['open']>) => {
        const request = open(...args)
        let success: IDBOpenDBRequest['onsuccess'] = null
        Object.defineProperty(request, 'onsuccess', { set: (handler) => { success = handler } })
        request.addEventListener('success', (event) => {
          release = () => success?.call(request, event)
        })
        return request
      }).as('pendingOpen')
    })
    cy.get('[role=dialog]').contains('button', /^Excluir exercício$/).then(($button) => {
      $button[0].click()
      $button[0].click()
    })
    cy.get('[role=dialog]').contains('button', 'Excluindo…').should('be.disabled')
    cy.get('[role=dialog]').contains('button', 'Cancelar').should('be.disabled')
    cy.get('[role=dialog] [role=alert]').should('not.exist')
    cy.press(Cypress.Keyboard.Keys.ESC)
    cy.get('[role=dialog] [aria-label=Fechar]').click()
    cy.go('back')
    cy.contains('[role=dialog]', 'Excluir exercício?').should('be.visible')
    cy.get<string>('@detailsPath').then((path) => cy.location('pathname').should('eq', path))
    cy.get('@pendingOpen').should('have.been.calledOnce')
    cy.wrap(null).should(() => expect(release).to.be.a('function'))
    cy.get('@pendingOpen').then((stub) => (stub as unknown as sinon.SinonStub).restore())
    cy.then(() => release!())
    cy.location('pathname').should('eq', listPath)
    cy.get('[role=dialog]').should('not.exist')
    cy.get('output').should('have.text', '0 exercícios')
    cy.reload()
    cy.get('output').should('have.text', '0 exercícios')
  })

  it('edita os campos preservando a identidade, confirma a gravação e dispensa recarga', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.contains('button', 'Supino reto').click()
    cy.location('pathname').as('detailsPath', { type: 'static' })
    cy.window().its('document').as('originalDocument', { type: 'static' })
    openEdit()
    cy.contains('h1', 'Editar exercício').should('be.visible')
    cy.contains('button', 'Salvar alterações').should('be.disabled')
    field().should('have.value', 'Supino reto').clear().type('Crucifixo inclinado')
    select('Peitoral', 'Ombros')
    select('Barra', 'Halteres')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('Exercício atualizado com sucesso').should('be.visible')
    cy.contains('h1', 'Crucifixo inclinado').should('be.visible')
    cy.contains('dd', 'Ombros').should('be.visible')
    cy.contains('dd', 'Halteres').should('be.visible')
    cy.get<string>('@detailsPath').then((path) => {
      cy.location('pathname').should('eq', path)
    })
    cy.get<Document>('@originalDocument').then((original) => {
      cy.document().should('eq', original)
    })
    cy.reload()
    cy.contains('h1', 'Crucifixo inclinado').should('be.visible')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.get('output').should('have.text', '1 exercício')
    cy.contains('button', 'Crucifixo inclinado').should('contain.text', 'Ombros · Halteres')
    cy.contains('button', 'Supino reto').should('not.exist')
  })

  it('bloqueia duplicata na edição e preserva os dados se o usuário descartar', () => {
    openForm()
    fill('Supino reto')
    save().click()
    openForm()
    fill('Crucifixo reto')
    save().click()
    cy.contains('button', 'Crucifixo reto').click()
    openEdit()
    field().clear().type(' SUPÍNO  reto ')
    cy.contains('button', 'Salvar alterações').click()
    cy.get('[role=alert]').should('contain.text', 'Já existe um exercício')
    field().should('have.value', ' SUPÍNO  reto ')
    cy.get('[aria-label="Voltar ao exercício"]').click()
    cy.get('[role=alertdialog]').contains('button', 'Continuar editando').click()
    field().should('have.value', ' SUPÍNO  reto ')
    cy.get('[aria-label="Voltar ao exercício"]').click()
    cy.get('[role=alertdialog]').contains('button', 'Descartar').click()
    cy.contains('h1', 'Crucifixo reto').should('be.visible')
    openEdit()
    field().should('have.value', 'Crucifixo reto')
    cy.get('[aria-label="Voltar ao exercício"]').click()
    cy.contains('h1', 'Crucifixo reto').should('be.visible')
    cy.get('[role=alertdialog]').should('not.exist')
  })

  it('abre a edição diretamente e preserva os campos quando a gravação falha', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.contains('button', 'Supino reto').click()
    cy.location('pathname').then((path) => cy.visit(`${path}/editar`))
    cy.contains('h1', 'Editar exercício').should('be.visible')
    field().should('have.value', 'Supino reto').clear().type('SUPÍNO reto')
    let restore: () => void
    cy.window().then((window) => {
      const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
      restore = () => stub.restore()
    })
    cy.contains('button', 'Salvar alterações').click()
    cy.get('[role=alert]').should('contain.text', 'Tente novamente')
    field().should('have.value', 'SUPÍNO reto')
    cy.then(() => restore())
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('h1', 'SUPÍNO reto').should('be.visible')
    cy.contains('Exercício atualizado com sucesso').should('be.visible')
    cy.get('[aria-label="Voltar à biblioteca"]').click()
    cy.get('output').should('have.text', '1 exercício')
  })

  it('continua vinculando o exercício editado a fichas sem reescrever o snapshot de um treino ativo ou histórico', () => {
    openForm()
    fill('Supino reto')
    save().click()
    cy.contains('button', 'Supino reto').click()
    cy.location('pathname').then((path) => {
      const exerciseId = path.split('/').pop()
      cy.window().then((window) => new Cypress.Promise<void>((resolve, reject) => {
        const open = window.indexedDB.open('forge')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const transaction = db.transaction('routines', 'readwrite')
          transaction.objectStore('routines').add({
            id: 'edition-test', name: 'Ficha de edição', createdAt: Date.now(),
            exercises: [{ exerciseId, sets: 3, repsMin: 12, weightKg: 20 }],
          })
          transaction.oncomplete = () => { db.close(); resolve() }
          transaction.onabort = () => { db.close(); reject(transaction.error) }
        }
      }))
    })

    cy.visit('/app/fichas/edition-test')
    cy.contains('button', 'Iniciar treino').click()
    cy.contains('button', 'Supino reto').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.get('[aria-label="Ações do treino"]').click()
    cy.contains('button', 'Sair mantendo o treino').click()
    cy.visit(listPath)
    cy.contains('button', 'Supino reto').click()
    openEdit()
    field().clear().type('Supino máquina')
    select('Barra', 'Máquina')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('h1', 'Supino máquina').should('be.visible')

    cy.visit('/app/fichas/edition-test')
    cy.get('[aria-label="Exercícios da ficha"]').should('contain', 'Supino máquina')
    cy.get('[aria-label="Voltar ao treino em andamento"]').click()
    cy.contains('h1', 'Supino reto').should('be.visible')
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.contains('button', 'Finalizar treino').click()
    cy.contains('button', 'Finalizar mesmo assim').click()
    cy.get('[aria-label="Exercícios realizados"]').should('contain', 'Supino reto').and('not.contain', 'Supino máquina')
    cy.visit('/app/fichas/edition-test')
    cy.get('[aria-label="Exercícios da ficha"]').should('contain', 'Supino máquina')
  })

})
