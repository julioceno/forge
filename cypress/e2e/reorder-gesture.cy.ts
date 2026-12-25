export {}

const order = () => cy.get('ol[aria-label="Ordem dos exercícios"]')
const handle = (name: string) => order().find(`[aria-label="Reordenar ${name}"]`)

function dragBetween(source: string, destination: string, afterPreview?: () => void, cancel = false) {
  handle(source).scrollIntoView().then(($handle) => {
    const control = $handle[0]
    const first = control.closest('li')!
    const target = control.closest('ol')!.querySelector(`[aria-label="Reordenar ${destination}"]`)!.closest('li')!
    const from = control.getBoundingClientRect()
    const firstRect = first.getBoundingClientRect()
    const lastRect = target.getBoundingClientRect()
    const x = from.left + from.width / 2
    const y = from.top + from.height / 2
    const end = y + lastRect.top + lastRect.height / 2 - firstRect.top - firstRect.height / 2
    // Synthetic pointer events have no active native pointer to capture.
    cy.stub(control, 'setPointerCapture')
    const pointer = { eventConstructor: 'PointerEvent', pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, force: true }
    cy.wrap(control).trigger('pointerdown', { ...pointer, clientY: y })
    cy.wrap(control).trigger('pointermove', { ...pointer, clientY: end })
    cy.wrap(first).should('have.attr', 'data-reorder-dragging', 'true')
    for (const row of [first, target]) {
      cy.wrap(row).should(() => {
        const transform = row.ownerDocument.defaultView!.getComputedStyle(row).transform
        const offset = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42
        expect(Math.abs(offset)).to.be.greaterThan(8)
      })
    }
    afterPreview?.()
    cy.wrap(control).trigger(cancel ? 'pointercancel' : 'pointerup', { ...pointer, clientY: end })
  })
  order().find('[data-reorder-dragging]').should('not.exist')
}

// Sample real layout at each frame, rather than trusting the animation value
// alone. The released row must stay near its last preview and within the list.
function dropWithoutJump(source: string, destination: string, cancel = false) {
  handle(source).scrollIntoView().then(($handle) => {
    const control = $handle[0]
    const row = control.closest('li')!
    const list = row.closest('ol')!
    const target = list.querySelector(`[aria-label="Reordenar ${destination}"]`)!.closest('li')!
    const win = row.ownerDocument.defaultView!
    const from = control.getBoundingClientRect()
    const sourceRect = row.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    const x = from.left + from.width / 2
    const y = from.top + from.height / 2
    // Stop slightly short of the final slot, so the release has a spring to run.
    const endY = y + (targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2) * 0.9
    const pointer = { pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, bubbles: true }
    const event = { ...pointer, eventConstructor: 'PointerEvent', force: true }
    const capture = cy.stub(control, 'setPointerCapture')
    cy.wrap(control).trigger('pointerdown', { ...event, clientY: y })
    cy.wrap(control).trigger('pointermove', { ...event, clientY: endY })
    // Pointermove is a continuous React event. Wait for its committed preview,
    // rather than assuming the first requestAnimationFrame already contains it.
    cy.wrap(row).should('have.attr', 'data-reorder-dragging', 'true')
    return cy.wrap(row).then(() => new Cypress.Promise<void>((resolve, reject) => {
      let previous = row.getBoundingClientRect().top - list.getBoundingClientRect().top
      let remaining = 20
      const Pointer = (win as Window & typeof globalThis).PointerEvent
      control.dispatchEvent(new Pointer(cancel ? 'pointercancel' : 'pointerup', { ...pointer, clientY: endY }))
      function sample() {
        try {
          const rect = row.getBoundingClientRect()
          const bounds = list.getBoundingClientRect()
          const top = rect.top - bounds.top
          expect(top, 'within list top').to.be.at.least(-2)
          expect(rect.bottom, 'within list bottom').to.be.at.most(bounds.bottom + 2)
          expect(Math.abs(top - previous), 'no one-frame jump').to.be.lessThan(rect.height * 0.75)
          if (remaining === 20) {
            expect(row.dataset.reorderDragging, 'retains elevation after release').to.equal('true')
          }
          if (row.dataset.reorderDragging) {
            expect(win.getComputedStyle(row).zIndex).to.equal('1')
          }
          previous = top
          if (--remaining) win.requestAnimationFrame(sample)
          else { capture.restore(); resolve() }
        } catch (error) { reject(error) }
      }
      win.requestAnimationFrame(sample)
    }))
  })
  order().find('[data-reorder-dragging]').should('not.exist')
}

function seedRoutine(withThird = false) {
  const exercises = [
    { id: 'one', name: 'Supino reto', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino reto', createdAt: 1 },
    { id: 'two', name: 'Remada curvada', muscle: 'Costas', equipment: 'Barra', normalizedName: 'remada curvada', createdAt: 2 },
  ]
  if (withThird) exercises.push({
    id: 'three', name: 'Agachamento livre', muscle: 'Quadríceps', equipment: 'Barra', normalizedName: 'agachamento livre', createdAt: 3,
  })
  cy.visit('/')
  cy.window().then((window) => new Cypress.Promise<void>((resolve, reject) => {
    const remove = window.indexedDB.deleteDatabase('forge')
    remove.onerror = () => reject(remove.error)
    remove.onblocked = () => reject(new Error('Banco de teste em uso'))
    remove.onsuccess = () => {
      const open = window.indexedDB.open('forge', 2)
      open.onerror = () => reject(open.error)
      open.onupgradeneeded = () => {
        const store = open.result.createObjectStore('exercises', { keyPath: 'id' })
        store.createIndex('exerciseIdentity', ['normalizedName', 'muscle', 'equipment'], { unique: true })
        exercises.forEach((exercise) => store.add(exercise))
        open.result.createObjectStore('routines', { keyPath: 'id' }).add({
          id: 'exemplo', name: 'Treino A', createdAt: 1,
          exercises: exercises.map(({ id }) => ({ exerciseId: id, sets: 3, repsMin: 10 })),
        })
      }
      open.onsuccess = () => { open.result.close(); resolve() }
    }
  }))
}

describe('Reordenação por gesto', () => {
  it('acompanha o dedo, abre espaço e cancela sem alterar a ordem; preserva alternativa acessível', () => {
    cy.visit('/design-system#exercicios-fichas')
    dragBetween('Supino reto', 'Remada baixa', () => {
      order().find('li').first().should('contain.text', 'Supino reto')
    }, true)
    order().find('li').first().should('contain.text', 'Supino reto')
    handle('Supino reto').click()
    order().find('[aria-label="Descer Supino reto"]').click()
    order().find('li').first().should('contain.text', 'Remada baixa')
    cy.get('[data-cy=catalog-notice]').should('have.text', 'Supino reto: posição 2')
  })

  it('persiste a nova ordem da ficha após salvar e recarregar', () => {
    seedRoutine()
    cy.visit('/app/fichas/exemplo')
    cy.get('[aria-label="Editar ficha"]', { timeout: 15000 }).click()
    // A edição abre diretamente na configuração. As linhas podem ter alturas diferentes.
    cy.get('ol[aria-label="Ordem dos exercícios"] li').should('have.length', 2)
    dragBetween('Supino reto', 'Remada curvada')
    order().find('li').first().should('contain.text', 'Remada curvada')
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('Ficha atualizada com sucesso').should('be.visible')
    cy.reload()
    cy.contains('button', 'Treino A').click()
    cy.get('ol[aria-label="Exercícios da ficha"] li').first().should('contain.text', 'Remada curvada')
  })

  it('mantém continuidade visual em solturas consecutivas e cancelamento com três exercícios', () => {
    seedRoutine(true)
    cy.visit('/app/fichas/exemplo')
    cy.get('[aria-label="Editar ficha"]', { timeout: 15000 }).click()
    order().find('li').should('have.length', 3)
    const expectOrder = (names: string[]) => {
      order().find('li').should(($rows) => {
        names.forEach((name, index) => expect($rows[index].textContent).to.include(name))
      })
    }
    dropWithoutJump('Supino reto', 'Agachamento livre')
    expectOrder(['Remada curvada', 'Agachamento livre', 'Supino reto'])
    dropWithoutJump('Supino reto', 'Remada curvada')
    expectOrder(['Supino reto', 'Remada curvada', 'Agachamento livre'])
    dropWithoutJump('Agachamento livre', 'Supino reto')
    expectOrder(['Agachamento livre', 'Supino reto', 'Remada curvada'])
    dropWithoutJump('Agachamento livre', 'Remada curvada', true)
    expectOrder(['Agachamento livre', 'Supino reto', 'Remada curvada'])
    cy.contains('button', 'Salvar alterações').click()
    cy.contains('Ficha atualizada com sucesso').should('be.visible')
    cy.reload()
    cy.contains('button', 'Treino A').click()
    cy.get('ol[aria-label="Exercícios da ficha"] li').should(($rows) => {
      ['Agachamento livre', 'Supino reto', 'Remada curvada'].forEach((name, index) => {
        expect($rows[index].textContent).to.include(name)
      })
    })
  })

  it('persiste a reordenação durante o treino sem alterar a ficha de origem', () => {
    seedRoutine()
    cy.visit('/app/fichas/exemplo')
    cy.contains('button', 'Iniciar treino').click()
    cy.get('[aria-label="Ações do treino"]').click()
    cy.contains('button', 'Reordenar exercícios').click()
    dragBetween('Supino reto', 'Remada curvada')
    order().find('li').first().should('contain.text', 'Remada curvada')
    cy.contains('button', 'Concluir reordenação').click()
    cy.get('main ul li').first().should('contain.text', 'Remada curvada')
    cy.reload()
    cy.get('main ul li').first().should('contain.text', 'Remada curvada')
    cy.visit('/app/fichas/exemplo')
    cy.get('ol[aria-label="Exercícios da ficha"] li').first().should('contain.text', 'Supino reto')
  })
})
