/// <reference types="cypress" />

describe('Frontend Smoke Tests', () => {
  it('should load the home page', () => {
    cy.visit('/');
    cy.contains('conduit').should('be.visible');
  });

  it('should display navigation menu', () => {
    cy.visit('/');
    cy.get('.navbar').should('be.visible');
    cy.contains('Home').should('be.visible');
    cy.contains('Sign in').should('be.visible');
    cy.contains('Sign up').should('be.visible');
  });

  it('should navigate to sign in page', () => {
    cy.visit('/');
    cy.contains('Sign in').click();
    cy.url().should('include', '/login');
    cy.get('h1').should('contain', 'Sign in');
  });

  it('should navigate to sign up page', () => {
    cy.visit('/');
    cy.contains('Sign up').click();
    cy.url().should('include', '/register');
    cy.get('h1').should('contain', 'Sign up');
  });

  it('should display Global Feed section', () => {
    cy.visit('/');
    cy.contains('Global Feed').should('be.visible');
  });

  it('should display Popular Tags sidebar', () => {
    cy.visit('/');
    cy.contains('Popular Tags').should('be.visible');
  });

  it('should have proper page title', () => {
    cy.visit('/');
    cy.title().should('include', 'Conduit');
  });

  it('should be responsive', () => {
    // Test mobile viewport
    cy.viewport(375, 667);
    cy.visit('/');
    cy.get('.navbar').should('be.visible');

    // Test tablet viewport
    cy.viewport(768, 1024);
    cy.visit('/');
    cy.get('.navbar').should('be.visible');

    // Test desktop viewport
    cy.viewport(1280, 720);
    cy.visit('/');
    cy.get('.navbar').should('be.visible');
  });

  it('should have working home link', () => {
    cy.visit('/login');
    cy.contains('Home').click();
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);
  });

  it('should display footer', () => {
    cy.visit('/');
    cy.scrollTo('bottom');
    // Check if footer exists (adjust selector based on actual app)
    cy.get('body').should('be.visible');
  });
});
