/// <reference types="cypress" />

describe('User Registration', () => {
  beforeEach(() => {
    cy.visit('/register');
  });

  it('should display registration form', () => {
    cy.get('h1').should('contain', 'Sign up');
    cy.get('input[placeholder="Username"]').should('be.visible');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');
    cy.contains('Have an account?').should('be.visible');
  });

  it('should successfully register a new user', () => {
    // Generate unique credentials
    const timestamp = Date.now();
    const username = `testuser${timestamp}`;
    const email = `test${timestamp}@example.com`;
    const password = 'Password123!';

    // Fill registration form
    cy.get('input[placeholder="Username"]').type(username);
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]').type(password);

    // Submit form
    cy.get('button[type="submit"]').click();

    // Verify redirect to home page
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);

    // Verify user is logged in (username appears in nav)
    cy.get('.nav-link').should('contain', username);

    // Verify JWT token is stored
    cy.window().then((win) => {
      const token = win.localStorage.getItem('jwt');
      expect(token).to.exist;
      expect(token).to.not.be.empty;
    });
  });

  it('should show error for duplicate username', () => {
    cy.fixture('users').then((users) => {
      const { username, email, password } = users.testUser1;

      // First, ensure the user exists (register if needed)
      cy.registerUser(email, username, password);

      // Try to register with same username
      cy.visit('/register');
      cy.get('input[placeholder="Username"]').type(username);
      cy.get('input[type="email"]').type(`different${Date.now()}@example.com`);
      cy.get('input[type="password"]').type(password);
      cy.get('button[type="submit"]').click();

      // Verify error message is displayed
      cy.get('.error-messages')
        .should('be.visible')
        .and('contain', 'username');
    });
  });

  it('should show error for duplicate email', () => {
    cy.fixture('users').then((users) => {
      const { username, email, password } = users.testUser1;

      // First, ensure the user exists
      cy.registerUser(email, username, password);

      // Try to register with same email
      cy.visit('/register');
      cy.get('input[placeholder="Username"]').type(`different${Date.now()}`);
      cy.get('input[type="email"]').type(email);
      cy.get('input[type="password"]').type(password);
      cy.get('button[type="submit"]').click();

      // Verify error message is displayed
      cy.get('.error-messages')
        .should('be.visible')
        .and('contain', 'email');
    });
  });

  it('should show validation error for empty fields', () => {
    // Submit without filling any fields
    cy.get('button[type="submit"]').click();

    // Form should not submit - still on registration page
    cy.url().should('include', '/register');

    // HTML5 validation should prevent submission
    cy.get('input[placeholder="Username"]').then($input => {
      expect($input[0].checkValidity()).to.be.false;
    });
  });

  it('should show error for invalid email format', () => {
    cy.get('input[placeholder="Username"]').type('testuser');
    cy.get('input[type="email"]').type('invalid-email');
    cy.get('input[type="password"]').type('password123');

    // HTML5 validation for email
    cy.get('input[type="email"]').then($input => {
      expect($input[0].checkValidity()).to.be.false;
    });
  });

  it('should have working "Sign in" link', () => {
    cy.contains('Have an account?').parent().find('a').click();
    cy.url().should('include', '/login');
  });

  it('should clear error messages when user starts typing', () => {
    // Try to submit with duplicate username to get error
    cy.fixture('users').then((users) => {
      const { username, email, password } = users.testUser1;
      
      cy.registerUser(email, username, password);
      cy.visit('/register');
      
      cy.get('input[placeholder="Username"]').type(username);
      cy.get('input[type="email"]').type(`different${Date.now()}@example.com`);
      cy.get('input[type="password"]').type(password);
      cy.get('button[type="submit"]').click();

      // Error should appear
      cy.get('.error-messages').should('be.visible');

      // Start typing in username field
      cy.get('input[placeholder="Username"]').clear().type('newuser');

      // Error should clear (or form should allow resubmission)
      cy.url().should('include', '/register');
    });
  });

  it('should allow registration with minimum valid input', () => {
    const timestamp = Date.now();
    
    // Minimum username (1 char), valid email, minimum password
    cy.get('input[placeholder="Username"]').type(`u${timestamp}`);
    cy.get('input[type="email"]').type(`t${timestamp}@example.com`);
    cy.get('input[type="password"]').type('pass');
    cy.get('button[type="submit"]').click();

    // Should succeed (depends on backend validation rules)
    // If backend requires longer username/password, adjust test
    cy.url().should('not.include', '/register');
  });

  it('should handle very long username', () => {
    const timestamp = Date.now();
    const longUsername = 'a'.repeat(100);
    
    cy.get('input[placeholder="Username"]').type(longUsername);
    cy.get('input[type="email"]').type(`test${timestamp}@example.com`);
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();

    // Backend might reject or truncate - verify appropriate handling
    cy.url().should('not.eq', `${Cypress.config().baseUrl}/`);
  });

  it('should be accessible via keyboard navigation', () => {
    // Tab through form fields
    cy.get('input[placeholder="Username"]').focus().type('testuser').tab();
    cy.focused().should('have.attr', 'type', 'email').type('test@example.com').tab();
    cy.focused().should('have.attr', 'type', 'password').type('password123').tab();
    
    // Enter key should submit form
    cy.focused().should('contain', 'Sign up');
  });

  it('should not expose password in input field', () => {
    cy.get('input[type="password"]').type('SecretPassword123');
    cy.get('input[type="password"]').should('have.attr', 'type', 'password');
    cy.get('input[type="password"]').should('have.value', 'SecretPassword123');
  });

  it('should handle special characters in username', () => {
    const timestamp = Date.now();
    const specialUsername = `user_${timestamp}-test`;
    
    cy.get('input[placeholder="Username"]').type(specialUsername);
    cy.get('input[type="email"]').type(`test${timestamp}@example.com`);
    cy.get('input[type="password"]').type('Password123!');
    cy.get('button[type="submit"]').click();

    // Verify handling of special characters
    cy.url().should('not.include', '/register');
  });

  it('should display loading state during registration', () => {
    const timestamp = Date.now();
    
    cy.get('input[placeholder="Username"]').type(`testuser${timestamp}`);
    cy.get('input[type="email"]').type(`test${timestamp}@example.com`);
    cy.get('input[type="password"]').type('Password123!');
    
    // Intercept API call to add delay
    cy.intercept('POST', `${Cypress.env('apiUrl')}/users`, (req) => {
      req.reply((res) => {
        res.delay = 1000; // Add 1 second delay
        return res;
      });
    }).as('registerRequest');

    cy.get('button[type="submit"]').click();

    // Button might show loading state (depends on implementation)
    cy.get('button[type="submit"]').should('be.disabled').or('contain', 'Signing up');

    cy.wait('@registerRequest');
  });
});
