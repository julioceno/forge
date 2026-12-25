export {}

const fixture = [
  { id: 'supino', name: 'Supino', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino', createdAt: 1 },
  { id: 'remada', name: 'Remada', muscle: 'Costas', equipment: 'Halteres', normalizedName: 'remada', createdAt: 2 },
]

function button(label: string) {
  return cy.contains('button', label)
}

function seedVersionTwo() {
  cy.visit('/')
  cy.window().then((window) => new Cypress.Promise<void>((resolve, reject) => {
    const remove = window.indexedDB.deleteDatabase('forge')
    remove.onerror = () => reject(remove.error)
    remove.onblocked = () => reject(new Error('Banco de teste em uso'))
    remove.onsuccess = () => {
      const open = window.indexedDB.open('forge', 2)
      open.onerror = () => reject(open.error)
      open.onupgradeneeded = () => {
        const exercises = open.result.createObjectStore('exercises', { keyPath: 'id' })
        exercises.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
        fixture.forEach((exercise) => exercises.add(exercise))
        open.result.createObjectStore('routines', { keyPath: 'id' }).add({
          id: 'push', name: 'Push A', createdAt: 1,
          exercises: fixture.map(({ id }) => ({ exerciseId: id, sets: 3, repsMin: 12, weightKg: 20, restSeconds: 30 })),
        })
      }
      open.onsuccess = () => { open.result.close(); resolve() }
    }
  }))
}

describe('US-003 — execução e histórico de treino', () => {
  beforeEach(seedVersionTwo)

  it('inicia pela home, registra fora de ordem, restaura após reload e salva parcialmente', () => {
    cy.visit('/app')
    button('Treinar agora').should('be.enabled').click()
    cy.get('[role=dialog]').contains('button', 'Push A').click()
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('be.visible')
    button('Remada').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    cy.contains('h1', 'Remada').should('be.visible')
    button('Descanso').click()
    button('Iniciar descanso').click()
    cy.get('[role="timer"]').should('be.visible')
    cy.reload()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    cy.get('[aria-label="Ações do treino"]').click()
    button('Pausar e sair').click()
    cy.location('pathname').should('eq', '/app')
    button('Retomar treino').click()
    cy.location('pathname').should('eq', '/app/treino')
    button('Remada').should('contain', 'Parcial').click()
    cy.contains('h1', 'Remada').should('be.visible')
    button('Finalizar treino').click()
    cy.contains('Finalizar treino com séries pendentes?').should('be.visible')
    cy.get('[role="alertdialog"]').contains('button', 'Cancelar').click()
    cy.get('[aria-label="Desmarcar série 1"]').should('be.visible')
    button('Finalizar treino').click()
    button('Finalizar mesmo assim').click()
    cy.contains('Treino salvo com sucesso').should('be.visible')
    cy.get('[aria-label="Exercícios realizados"]').should('contain', 'Remada').and('not.contain', 'Supino')
    cy.visit('/app/fichas/push')
    cy.contains('Supino').should('be.visible')
    cy.contains('Remada').should('be.visible')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('not.exist')
  })

  it('continua diretamente pela Home e recalcula o progresso por séries', () => {
    cy.visit('/app')
    button('Treinar agora').should('be.enabled').click()
    cy.get('[role=dialog]').contains('button', 'Push A').click()
    button('Supino').click()
    cy.get('[aria-label="Ações do treino"]').click()
    button('Sair mantendo o treino').click()
    button('Continuar treino').click()
    cy.location('pathname').should('eq', '/app/treino')
    button('Supino').should('contain', 'Em andamento').click()
    cy.contains('h1', 'Supino').should('be.visible')

    function checkProgress(done: number, total: number, percentage: number, exercises: number) {
      cy.get('main').contains('button', /^Visão geral$/).click()
      cy.get('[role="progressbar"][aria-label="Séries concluídas"]').should('have.attr', 'aria-valuenow', String(percentage))
      cy.contains(`${done} de ${total} séries concluídas`).should('be.visible')
      cy.contains(`${exercises} de 2 exercícios concluídos`).should('be.visible')
    }

    cy.get('[aria-label="Concluir série 1"]').click()
    checkProgress(1, 6, 17, 0)

    button('Supino').click()
    cy.get('[aria-label="Desmarcar série 1"]').click()
    checkProgress(0, 6, 0, 0)

    button('Supino').click()
    for (const number of [1, 2, 3]) {
      cy.get(`[aria-label="Concluir série ${number}"]`).click()
    }
    checkProgress(3, 6, 50, 1)

    button('Supino').click()
    button('Adicionar série').click()
    checkProgress(3, 7, 43, 0)

    button('Supino').click()
    cy.get('[aria-label="Editar série 4"]').click()
    cy.get('[aria-label="Remover série 4"]').click()
    checkProgress(3, 6, 50, 1)

    button('Supino').click()
    button('Ajustar exercício').click()
    button('Pular exercício').click()
    checkProgress(0, 6, 0, 0)
    button('Supino').should('contain', 'Pulado')
  })

  it('impede excluir exercício vinculado e exclui treino do histórico preservando a ficha', () => {
    cy.visit('/app/exercicios')
    button('Supino').click()
    cy.get('[aria-label="Ações do exercício"]').click()
    cy.get('[role="dialog"]').contains('button', 'Excluir exercício').click()
    cy.contains('[role="dialog"]', 'Excluir exercício?').should('be.visible')
    cy.get('[role="dialog"]').contains('button', 'Excluir exercício').click()
    cy.contains('Este exercício está vinculado a uma ficha').should('be.visible')
    cy.get('[role="dialog"]').contains('button', 'Cancelar').click()
    cy.get('[role="dialog"]').should('not.exist')

    cy.visit('/app')
    button('Treinar agora').should('be.enabled').click()
    cy.get('[role=dialog]').contains('button', 'Push A').click()
    button('Supino').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    button('Finalizar treino').click()
    button('Finalizar mesmo assim').click()
    button('Excluir treino').click()
    cy.get('[role="alertdialog"]').contains('button', 'Excluir').click()
    cy.contains('Treino excluído com sucesso').should('be.visible')
    cy.contains('Nenhum treino registrado').should('be.visible')
    cy.visit('/app/fichas/push')
    cy.contains('Supino').should('be.visible')
  })

  it('salva cargas e repetições diferentes por série e finaliza a sessão pela ação visível', () => {
    cy.visit('/app/fichas/push')
    button('Iniciar treino').click()
    button('Supino').click()

    const series = [[40, 12], [45.5, 9], [35, 7]]
    series.forEach(([weight, reps], index) => {
      const number = index + 1
      cy.get(`[aria-label="Editar série ${number}"]`).click()
      cy.get(`[aria-label="Valores da série ${number}"]`).within(() => {
        button('Digitar valores').click()
        cy.get('input').eq(0).clear().type(String(weight).replace('.', ','))
        cy.get('input').eq(1).clear().type(String(reps))
      })
      cy.get(`[aria-label="Concluir série ${number}"]`).click()
    })

    cy.reload()
    cy.get('ol[aria-label="Séries"] > li').eq(0).should('contain', '12 reps · 40 kg')
    cy.get('ol[aria-label="Séries"] > li').eq(1).should('contain', '9 reps · 45,5 kg')
    cy.get('ol[aria-label="Séries"] > li').eq(2).should('contain', '7 reps · 35 kg')
    cy.get('main').scrollTo('bottom', { ensureScrollable: false })
    cy.get('footer').should(($footer) => {
      const footer = $footer[0]
      const viewport = footer.ownerDocument.defaultView!
      expect(footer.getBoundingClientRect().bottom).to.be.closeTo(viewport.innerHeight, 1)
    }).contains('button', 'Finalizar treino').should('be.visible').click()
    button('Finalizar mesmo assim').click()
    cy.contains('Treino salvo com sucesso').should('be.visible')
    cy.contains('12 × 40 kg · 9 × 45,5 kg · 7 × 35 kg').should('be.visible')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('not.exist')
  })

  it('destaca a finalização em verde quando todos os exercícios são concluídos', () => {
    cy.visit('/app/fichas/push')
    button('Iniciar treino').click()
    button('Supino').click()
    const finish = () => cy.get('footer').contains('button', 'Finalizar treino')
    finish().should('not.have.class', 'bg-primary')

    for (const number of [1, 2, 3]) {
      cy.get(`[aria-label="Concluir série ${number}"]`).click()
    }
    finish().should('not.have.class', 'bg-primary')
    button('Próximo exercício').click()
    for (const number of [1, 2, 3]) {
      cy.get(`[aria-label="Concluir série ${number}"]`).click()
    }
    finish().should('have.class', 'bg-primary')
    cy.get('[aria-label="Desmarcar série 3"]').click()
    finish().should('not.have.class', 'bg-primary')
    cy.get('[aria-label="Concluir série 3"]').click()
    finish().should('have.class', 'bg-primary').click()
    cy.contains('Resumo do treino').should('be.visible')
  })

  it('permite encerrar a sessão vazia sem criar treino no histórico', () => {
    cy.visit('/app/fichas/push')
    button('Iniciar treino').click()
    button('Finalizar treino').click()
    cy.contains('Encerrar treino sem séries registradas?').should('be.visible')
    button('Encerrar treino').click()
    cy.location('pathname').should('eq', '/app')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('not.exist')
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Evolução').click()
    cy.get('[aria-label="Áreas da evolução"]').contains('button', 'Histórico').click()
    cy.contains('Nenhum treino registrado').should('be.visible')
  })

  it('mantém o lançamento manual compacto e detalhes opcionais em telas estreitas', () => {
    cy.viewport(320, 568)
    cy.visit('/app/historico/novo')
    cy.contains('h1', 'Registrar treino').should('be.visible')
    cy.get('input[type="date"]').should('be.visible').then(($date) => {
      const section = $date.closest('section')[0].getBoundingClientRect()
      const date = $date[0].getBoundingClientRect()
      expect(date.left).to.be.at.least(section.left)
      expect(date.right).to.be.at.most(section.right + 1)
    })
    cy.get('input[type="time"]').should('not.exist')
    button('Usar uma ficha').scrollIntoView().should('be.visible')
    button('Adicionar exercício').scrollIntoView().should('be.visible')
    button('Salvar treino').should('be.visible').and('be.disabled')
    button('Mais detalhes').click()
    cy.get('[role="dialog"] input[type="time"]').should('be.visible')
    cy.get('[role="dialog"] input[inputmode="decimal"]').type('45')
    cy.get('[role="dialog"] textarea').scrollIntoView().type('Observação')
    cy.get('[role="dialog"]').contains('button', 'Concluir').click()
    cy.get('[role="dialog"]').should('not.exist')
    button('Mais detalhes').click()
    cy.get('[role="dialog"] input[inputmode="decimal"]').should('have.value', '45')
    cy.get('[role="dialog"] textarea').should('have.value', 'Observação')
  })

  it('revisa lançamento manual sem cronômetro e corrige o mesmo registro', () => {
    cy.visit('/app')
    cy.get('button[aria-label="Registrar treino manualmente"]').should('have.class', 'bg-surface').click()
    cy.location('pathname').should('eq', '/app/historico/novo')
    cy.get('input[type="date"]').clear().type('2026-12-20')
    cy.get('input[type="time"]').should('not.exist')
    button('Mais detalhes').click()
    cy.get('[role="dialog"]').should('contain', 'Campos opcionais')
    cy.get('input[type="time"]').type('18:30')
    cy.get('[role="dialog"] textarea').type('Treino revisado')
    cy.get('[role="dialog"]').contains('button', 'Concluir').click()
    cy.get('[role="dialog"]').should('not.exist')
    button('Mais detalhes').click()
    cy.get('input[type="time"]').should('have.value', '18:30')
    cy.get('[role="dialog"] textarea').should('have.value', 'Treino revisado')
    cy.get('[role="dialog"]').contains('button', 'Concluir').click()
    cy.get('[role="dialog"]').should('not.exist')
    button('Usar uma ficha').click()
    button('Push A').click()
    button('Salvar treino').should('be.disabled')
    button('Supino').click()
    cy.get('[aria-label="Concluir série 1"]').click()
    button('Voltar aos registros').click()
    button('Salvar treino').click()
    cy.contains('Treino salvo com sucesso').should('be.visible')
    cy.contains('Não informado').should('be.visible')
    cy.contains('20/12/2026').should('be.visible')
    cy.contains('a', 'Editar registros').click()
    button('Mais detalhes').click()
    cy.get('input[type="time"]').should('have.value', '18:30')
    cy.get('[role="dialog"] textarea').should('have.value', 'Treino revisado')
    cy.get('[role="dialog"]').contains('button', 'Concluir').click()
    cy.get('[role="dialog"]').should('not.exist')
    button('Supino').click()
    button('Adicionar série').click()
    cy.get('[aria-label="Concluir série 2"]').click()
    button('Voltar aos registros').click()
    button('Salvar treino').click()
    cy.contains('a', 'Voltar ao histórico').click()
    cy.contains('2 séries').should('be.visible')
    cy.get('li').filter(':contains("Push A")').should('have.length', 1)
    cy.get('[aria-label="Navegação principal"]').contains('a', 'Evolução').click()
    cy.get('[aria-label="Áreas da evolução"]').contains('button', 'Histórico').click()
    cy.contains('a', 'Push A').click()
    cy.contains('h1', 'Resumo do treino').should('be.visible')
    cy.get('[aria-label="Voltar ao treino em andamento"]').should('not.exist')
  })

  it('altera a ordem e adiciona um exercício sem alterar a ficha de origem', () => {
    cy.visit('/app/fichas')
    cy.get('button[aria-label="Iniciar treino Push A"]').should('be.visible').and('have.text', '').click()
    cy.get('[aria-label="Ações do treino"]').click()
    button('Reordenar exercícios').click()
    cy.get('[aria-label="Reordenar Remada"]').click()
    cy.get('[aria-label="Subir Remada"]').click()
    button('Concluir reordenação').click()
    cy.get('main ul li').first().should('contain', 'Remada')
    cy.get('[aria-label="Ações do treino"]').click()
    button('Adicionar exercício').click()
    cy.get('[role="dialog"]').contains('button', 'Supino').click()
    cy.contains('h1', 'Supino').should('be.visible')
    cy.get('[aria-label="Concluir série 1"]').click()
    button('Visão geral').click()
    cy.get('main ul li').should('have.length', 3)
    cy.visit('/app/fichas/push')
    cy.get('main ol li').should('have.length', 2).first().should('contain', 'Supino')
    button('Iniciar treino').click()
    cy.contains('Treino em andamento').should('be.visible')
    button('Voltar ao treino atual').click()
    cy.get('main ul li').should('have.length', 3)
  })

})
