/// <reference types="cypress" />

describe('User Login', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('should display login form', () => {
    cy.get('h1').should('contain', 'Sign in');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible').and('contain', 'Sign in');
    cy.contains('Need an account?').should('be.visible');
  });

  it('should successfully login with valid credentials', () => {
    cy.fixture('users').then((users) => {
      const { email, username, password } = users.testUser1;

      // Ensure user exists
      cy.registerUser(email, username, password);

      // Login
      cy.visit('/login');
      cy.get('input[type="email"]').type(email);
      cy.get('input[type="password"]').type(password);
      cy.get('button[type="submit"]').click();

      // Verify redirect to home
      cy.url().should('eq', `${Cypress.config().baseUrl}/`);

      // Verify logged in state
      cy.get('.nav-link').should('contain', username);
    });
  });

  it('should show error for invalid credentials', () => {
    cy.get('input[type="email"]').type('nonexistent@example.com');
    cy.get('input[type="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();

    // Should stay on login page
    cy.url().should('include', '/login');

    // Should show error message
    cy.get('.error-messages').should('be.visible');
  });

  it('should show error for empty email', () => {
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();

    // HTML5 validation
    cy.get('input[type="email"]').then($input => {
      expect($input[0].checkValidity()).to.be.false;
    });
  });

  it('should show error for empty password', () => {
    cy.get('input[type="email"]').type('test@example.com');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/login');
  });

  it('should have working "Sign up" link', () => {
    cy.contains('Need an account?').parent().find('a').click();
    cy.url().should('include', '/register');
  });

  it('should persist login after page reload', () => {
    cy.fixture('users').then((users) => {
      const { email, username, password } = users.testUser1;

      cy.registerUser(email, username, password);
      cy.loginViaUI(email, password);

      // Reload page
      cy.reload();

      // Should still be logged in
      cy.get('.nav-link').should('contain', username);
    });
  });

  it('should handle login with different email formats', () => {
    cy.fixture('users').then((users) => {
      const timestamp = Date.now();
      const email = `test.user+tag${timestamp}@example.com`;
      const username = `testuser${timestamp}`;
      const password = 'Password123!';

      cy.registerUser(email, username, password);

      cy.visit('/login');
      cy.get('input[type="email"]').type(email);
      cy.get('input[type="password"]').type(password);
      cy.get('button[type="submit"]').click();

      cy.url().should('eq', `${Cypress.config().baseUrl}/`);
    });
  });

  it('should be accessible via keyboard', () => {
    cy.get('input[type="email"]').focus().type('test@example.com').tab();
    cy.focused().should('have.attr', 'type', 'password').type('password123');
  });

  it('should not expose password', () => {
    cy.get('input[type="password"]').type('SecretPassword');
    cy.get('input[type="password"]').should('have.attr', 'type', 'password');
  });
});
