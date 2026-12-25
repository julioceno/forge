/// <reference types="cypress" />

import { completeEmptyOnboarding } from '../helpers/onboarding'

describe('Comportamento nativo do PWA', () => {
  it('restringe viewport e menu contextual somente no aplicativo', () => {
    cy.visit('/')
    cy.get('meta[name=viewport]').should('have.attr', 'content').and('not.include', 'user-scalable=no')
    cy.visit('/app')
    cy.get('meta[name=viewport]').should('have.attr', 'content').and('include', 'user-scalable=no')
    cy.get('[data-forge-app]').should('have.css', 'touch-action', 'pan-x pan-y')
    cy.get('[data-forge-app]').then(($app) => {
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
      $app[0].dispatchEvent(event)
      expect(event.defaultPrevented).to.eq(true)
    })
    completeEmptyOnboarding()
    cy.visit('/app/fichas/nova')
    cy.get('input').first().then(($input) => {
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
      $input[0].dispatchEvent(event)
      expect(event.defaultPrevented).to.eq(false)
    })
    cy.visit('/')
    cy.get('meta[name=viewport]').should('have.attr', 'content').and('not.include', 'user-scalable=no')
  })
})
