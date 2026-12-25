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
  return cy.get('ol[aria-label="Ordem dos exercícios"] li').contains(name).closest('li')
}

function removeExercise(name: string) {
  row(name).find(`[aria-label="Ações de ${name}"]`).click()
  cy.get('[role=menu]').contains('Remover exercício').click()
  cy.get('[role=alertdialog]').contains('button', 'Remover').click()
  cy.get('[role=alertdialog]').should('not.exist')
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
    row('Remada curvada').find('[aria-label="Editar exercício Remada curvada"]').click()
    cy.get('[role=dialog]').within(() => {
      cy.get('[aria-label="Aumentar Séries"]').click()
      cy.contains('label', 'Repetições').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).clear().type('0'))
      cy.contains('button', 'Aplicar alterações').should('be.disabled')
    })
    cy.get('[role=dialog]').within(() => {
      cy.contains('label', 'Repetições').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).clear().type('8-12'))
      cy.contains('label', 'Carga (kg)').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).type('12,5'))
      cy.contains('label', 'Descanso (s)').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).type('90'))
    })
    cy.get('[role=dialog]').contains('button', 'Aplicar alterações').click()
    cy.get('[role=dialog]').should('not.exist')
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
    removeExercise('Supino reto')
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
      cy.contains('h1', 'Editar treino').should('be.visible')
      cy.contains('button', 'Salvar alterações').should('be.disabled')
      cy.get('[aria-label="Editar nome e descrição"]').click()
      cy.get('input').first().should('have.value', 'Treino original').clear().type('Treino revisado')
      cy.get('textarea').should('have.value', 'Descrição original').clear().type('Descrição revisada')
      cy.contains('button', 'Continuar').then(($button) => new Cypress.Promise<void>((resolve, reject) => {
        const win = $button[0].ownerDocument.defaultView!
        let frames = 20
        $button[0].click()
        function sample() {
          try {
            const footer = win.document.querySelector('[data-forge-fixed-footer]')!
            const rect = footer.getBoundingClientRect()
            expect(rect.bottom, 'footer stays on viewport during step animation').to.be.closeTo(win.innerHeight, 1)
            expect(rect.left).to.be.closeTo(0, 1)
            if (--frames) win.requestAnimationFrame(sample)
            else resolve()
          } catch (error) { reject(error) }
        }
        win.requestAnimationFrame(sample)
      }))
      removeExercise('Supino reto')
      cy.contains('button', 'Adicionar exercício').click()
      pick('Agachamento livre')
      row('Agachamento livre').find('[aria-label="Reordenar Agachamento livre"]').click()
      row('Agachamento livre').find('[aria-label="Subir Agachamento livre"]').click()
      row('Agachamento livre').find('[aria-label="Editar exercício Agachamento livre"]').click()
      cy.get('[role=dialog]').within(() => {
        cy.get('[aria-label="Aumentar Séries"]').click()
        cy.get('[aria-label="Opções de descanso"]').click()
      })
      cy.get('[role=dialog]').contains('button', '60 segundos').click()
      cy.contains('[role=dialog]', 'Descanso entre séries').should('not.exist')
      cy.get('[role=dialog]').contains('button', 'Aplicar alterações').click()
      cy.get('[role=dialog]').should('not.exist')
      cy.go('back')
      cy.get('[role=alertdialog]').contains('button', 'Continuar editando').click()
      cy.contains('Treino revisado').should('be.visible')
      row('Agachamento livre').should('contain.text', '60 s')
      let restore: () => void
      cy.window().then((window) => {
        const stub = cy.stub(window.indexedDB, 'open').throws(new DOMException('Falha de teste', 'QuotaExceededError'))
        restore = () => stub.restore()
      })
      cy.contains('button', 'Salvar alterações').click()
      cy.get('[role=alert]').should('contain.text', 'Seus dados continuam')
      row('Agachamento livre').should('contain.text', '60 s')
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

  it('aplica somente o exercício aberto e descarta mudanças locais por fechar, Esc e Voltar', () => {
    open('Treino compacto')
    pick('Supino reto', 'Remada curvada')
    cy.contains('button', 'Salvar ficha').click()
    cy.contains('button', 'Treino compacto').click()
    cy.get('[aria-label="Editar ficha"]').click()
    cy.contains('button', 'Salvar alterações').should('be.disabled')
    row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
    cy.get('[role=dialog] [aria-label="Aumentar Séries"]').click()
    cy.get('[role=dialog]').contains('button', 'Aplicar alterações').click()
    cy.get('[role=dialog]').should('not.exist')
    row('Supino reto').find('[data-cy=routine-exercise-indicators]').should('contain.text', 'Séries4')
    cy.contains('button', 'Salvar alterações').should('be.enabled')
    for (const close of ['button', 'escape', 'back']) {
      row('Remada curvada').find('[aria-label="Editar exercício Remada curvada"]').click()
      cy.get('[role=dialog] output[aria-label=Séries]').should('have.text', '3')
      cy.get('[role=dialog] [aria-label="Aumentar Séries"]').click()
      if (close === 'button') cy.get('[role=dialog] [aria-label=Fechar]').click()
      else if (close === 'escape') cy.press(Cypress.Keyboard.Keys.ESC)
      else cy.go('back')
      cy.get('[role=dialog]').should('not.exist')
      cy.get('[aria-label="Editar exercício Remada curvada"]').should('be.focused')
      row('Remada curvada').find('[data-cy=routine-exercise-indicators]').should('contain.text', 'Séries3')
      row('Supino reto').find('[data-cy=routine-exercise-indicators]').should('contain.text', 'Séries4')
    }
    row('Remada curvada').find('[aria-label="Ações de Remada curvada"]').click()
    cy.get('[role=menu]').contains('Remover exercício').click()
    cy.get('[role=alertdialog]').contains('button', 'Cancelar').click()
    row('Remada curvada').find('[aria-label="Ações de Remada curvada"]').should('be.focused')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('Ficha atualizada com sucesso').should('be.visible')
    cy.reload()
    cy.contains('button', 'Treino compacto').click()
    cy.get('ol[aria-label="Exercícios da ficha"] li').first().should('contain.text', '4 séries')
    cy.get('ol[aria-label="Exercícios da ficha"] li').last().should('contain.text', '3 séries')
  })

  it('alinha cards e controles em 320–430px e mantém ações acima do teclado', () => {
    open('Treino mobile')
    pick('Supino reto', 'Remada curvada')
    cy.contains('button', 'Salvar ficha').click()
    cy.contains('button', 'Treino mobile').click()
    cy.get('[aria-label="Editar ficha"]').click()
    for (const width of [320, 360, 390, 430]) {
      cy.viewport(width, 740)
      row('Supino reto').find('input').should('not.exist')
      row('Supino reto').find('[data-cy=routine-exercise-indicators]').should(($grid) => {
        const cells = Array.from($grid[0].children)
        const top = cells[0].getBoundingClientRect().top
        expect(cells).to.have.length(4)
        for (const cell of cells) expect(cell.getBoundingClientRect().top).to.be.closeTo(top, 1)
        expect(cells[2].textContent).to.eq('Carga—')
        expect(cells[3].textContent).to.eq('Descanso—')
      })
      cy.get('[data-forge-fixed-footer]').should(($footer) => {
        const rect = $footer[0].getBoundingClientRect()
        expect(rect.bottom).to.be.closeTo(740, 1)
        expect(rect.left).to.be.at.least(0)
        expect(rect.right).to.be.at.most(width)
        expect($footer.find('button')).to.have.length(2)
      })
      row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
      cy.get('[role=dialog]').should(($sheet) => {
        const sheet = $sheet[0]
        expect(sheet.scrollWidth).to.be.at.most(sheet.clientWidth)
        const controls = [...$sheet.find('input').toArray(), $sheet.find('output')[0].parentElement!]
        const rects = controls.map((element) => element.getBoundingClientRect())
        for (const rect of rects) {
          expect(rect.height).to.be.closeTo(56, 1)
          expect(rect.left).to.be.at.least(0)
          expect(rect.right).to.be.at.most(width)
        }
        expect(rects[0].top).to.be.closeTo(rects[3].top, 1)
        expect(rects[1].top).to.be.closeTo(rects[2].top, 1)
      })
      cy.get('[role=dialog] [aria-label=Fechar]').click()
      cy.get('[role=dialog]').should('not.exist')
    }
    cy.viewport(320, 740)
    row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
    cy.window().then((win) => {
      const viewport = win.visualViewport!
      Object.defineProperty(viewport, 'height', { configurable: true, value: 360 })
      viewport.dispatchEvent(new Event('resize'))
    })
    cy.get('[role=dialog]').should(($sheet) => {
      const rect = $sheet[0].getBoundingClientRect()
      expect(rect.top).to.be.at.least(15)
      expect(rect.bottom).to.be.at.most(361)
    })
    cy.get('[role=dialog] input[inputmode=decimal]').first().scrollIntoView().focus().type('12,5')
    cy.get('[role=dialog]').contains('button', 'Aplicar alterações').should(($button) => {
      expect($button[0].getBoundingClientRect().bottom).to.be.at.most(360)
    }).click()
    cy.get('[role=dialog]').should('not.exist')
    cy.window().then((win) => {
      Reflect.deleteProperty(win.visualViewport!, 'height')
      win.visualViewport!.dispatchEvent(new Event('resize'))
    })
    row('Supino reto').find('[data-cy=routine-exercise-indicators]').should('contain.text', '12,5 kg')
    // Also cover a keyboard that resizes the layout viewport, rather than overlaying it.
    cy.viewport(320, 360)
    row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
    cy.get('[role=dialog]').should(($sheet) => {
      expect($sheet[0].getBoundingClientRect().bottom).to.be.at.most(360)
      expect($sheet[0].scrollWidth).to.be.at.most($sheet[0].clientWidth)
    })
    cy.get('[role=dialog] input[inputmode=decimal]').first().scrollIntoView().clear().type('20')
    cy.get('[role=dialog]').contains('button', 'Aplicar alterações').should('be.visible').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.viewport(320, 740)
    row('Supino reto').find('[data-cy=routine-exercise-indicators]').should('contain.text', '20 kg')
    cy.get('main').should(($main) => expect($main[0].scrollWidth).to.be.at.most($main[0].clientWidth))
    row('Remada curvada').scrollIntoView()
    cy.get('[data-forge-fixed-footer]').should(($footer) => expect($footer[0].getBoundingClientRect().bottom).to.be.closeTo(740, 1))
    cy.screenshot('routine-editor-compact-320', { capture: 'viewport' })
    row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
    cy.get('[role=dialog]').should('be.visible')
    cy.screenshot('routine-exercise-sheet-320', { capture: 'viewport' })
  })

  it('salva a ficha editada sem alterar o snapshot da sessão ativa', () => {
    open('Treino independente')
    pick('Supino reto')
    cy.contains('button', 'Salvar ficha').click()
    cy.contains('button', 'Treino independente').click()
    cy.location('pathname').as('routinePath', { type: 'static' })
    cy.contains('button', 'Iniciar treino').click()
    cy.contains('button', 'Supino reto').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.get('[aria-label="Ações do treino"]').click()
    cy.contains('button', 'Sair mantendo o treino').click()
    cy.location('pathname').should('eq', '/app')
    cy.get<string>('@routinePath').then((url) => cy.visit(`${url}/editar`))
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('be.visible')
    row('Supino reto').find('[aria-label="Editar exercício Supino reto"]').click()
    cy.get('[role=dialog] [aria-label="Aumentar Séries"]').click()
    cy.get('[role=dialog]').contains('label', 'Repetições').then(($label) => cy.get(`[id="${$label.attr('for')}"]`).clear().type('15'))
    cy.get('[role=dialog]').contains('button', 'Aplicar alterações').click()
    cy.get('[role=dialog]').should('not.exist')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('Ficha atualizada com sucesso').should('be.visible')
    cy.get('[aria-label="Voltar ao treino em andamento"]').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.get('ol[aria-label="Séries"] > li').should('have.length', 3)
    cy.get('[aria-label="Editar série 2"]').should('contain.text', '10 reps')
    cy.reload()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.get('ol[aria-label="Séries"] > li').should('have.length', 3)
    cy.get('[aria-label="Editar série 2"]').should('contain.text', '10 reps')
    cy.get<string>('@routinePath').then((url) => cy.visit(url))
    cy.get('ol[aria-label="Exercícios da ficha"]').should('contain.text', '4 séries · 15 reps')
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
