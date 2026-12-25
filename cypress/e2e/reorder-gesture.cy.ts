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

function seedRoutine() {
  const exercises = [
    { id: 'one', name: 'Supino reto', muscle: 'Peitoral', equipment: 'Barra', normalizedName: 'supino reto', createdAt: 1 },
    { id: 'two', name: 'Remada curvada', muscle: 'Costas', equipment: 'Barra', normalizedName: 'remada curvada', createdAt: 2 },
  ]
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
