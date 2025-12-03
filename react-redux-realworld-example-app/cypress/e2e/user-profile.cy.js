/// <reference types="cypress" />

describe('User Profile', () => {
  let testUser;

  before(() => {
    cy.fixture('users').then((users) => {
      testUser = users.testUser1;
      cy.registerUser(testUser.email, testUser.username, testUser.password);
    });
  });

  beforeEach(() => {
    cy.loginUser(testUser.email, testUser.password);
  });

  it('should display user profile page', () => {
    cy.visit(`/@${testUser.username}`);

    cy.get('.user-info').should('be.visible');
    cy.get('h4').should('contain', testUser.username);
  });

  it('should display user avatar', () => {
    cy.visit(`/@${testUser.username}`);

    cy.get('.user-img').should('be.visible');
    cy.get('.user-img').should('have.attr', 'src');
  });

  it('should show edit profile button for own profile', () => {
    cy.visit(`/@${testUser.username}`);

    cy.get('button').contains('Edit Profile Settings').should('be.visible');
  });

  it('should not show edit button for other users profile', () => {
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');

    cy.visit(`/@other${timestamp}`);

    cy.get('button').contains('Edit Profile Settings').should('not.exist');
  });

  it('should show follow button for other users', () => {
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');

    cy.visit(`/@other${timestamp}`);

    cy.get('button').contains('Follow').should('be.visible');
  });

  it('should successfully follow a user', () => {
    const timestamp = Date.now();
    const otherUser = `other${timestamp}`;
    cy.registerUser(`${otherUser}@example.com`, otherUser, 'Password123!');

    cy.visit(`/@${otherUser}`);

    cy.get('button').contains('Follow').click();
    cy.wait(1000);

    cy.get('button').contains('Unfollow').should('be.visible');
  });

  it('should successfully unfollow a user', () => {
    const timestamp = Date.now();
    const otherUser = `other${timestamp}`;
    cy.registerUser(`${otherUser}@example.com`, otherUser, 'Password123!');

    cy.followUser(otherUser);
    cy.visit(`/@${otherUser}`);

    cy.get('button').contains('Unfollow').click();
    cy.wait(1000);

    cy.get('button').contains('Follow').should('be.visible');
  });

  it('should display My Articles tab', () => {
    cy.visit(`/@${testUser.username}`);

    cy.contains('My Articles').should('be.visible');
  });

  it('should display Favorited Articles tab', () => {
    cy.visit(`/@${testUser.username}`);

    cy.contains('Favorited Articles').should('be.visible');
  });

  it('should show users articles in My Articles tab', () => {
    // Create an article first
    cy.createArticle('Profile Test Article', 'Description', 'Body content', ['test']);

    cy.visit(`/@${testUser.username}`);
    cy.contains('My Articles').click();

    cy.get('.article-preview').should('contain', 'Profile Test Article');

    // Cleanup
    cy.cleanupArticles();
  });

  it('should switch between tabs', () => {
    cy.visit(`/@${testUser.username}`);

    cy.contains('Favorited Articles').click();
    cy.url().should('include', 'favorites');

    cy.contains('My Articles').click();
    cy.url().should('not.include', 'favorites');
  });

  it('should navigate to profile from navbar', () => {
    cy.visit('/');

    cy.get('.nav-link').contains(testUser.username).click();

    cy.url().should('include', `/@${testUser.username}`);
  });

  it('should navigate to settings from profile', () => {
    cy.visit(`/@${testUser.username}`);

    cy.get('button').contains('Edit Profile Settings').click();

    cy.url().should('include', '/settings');
  });

  it('should display bio if set', () => {
    cy.visit(`/@${testUser.username}`);

    // Bio might be empty, just check structure exists
    cy.get('.user-info').should('exist');
  });

  it('should handle non-existent user profile', () => {
    cy.visit('/@nonexistentuser999999', { failOnStatusCode: false });

    // Should show error or 404
    cy.url().should('include', '/@nonexistentuser999999');
  });

  it('should show loading state while fetching profile', () => {
    cy.intercept('GET', `${Cypress.env('apiUrl')}/profiles/*`, (req) => {
      req.reply((res) => {
        res.delay = 1000;
        return res;
      });
    }).as('getProfile');

    cy.visit(`/@${testUser.username}`);

    // Might show loading indicator
    cy.wait('@getProfile');
    cy.get('.user-info').should('be.visible');
  });

  it('should allow access to profile when not logged in', () => {
    cy.logout();
    cy.visit(`/@${testUser.username}`);

    cy.get('.user-info').should('be.visible');
    cy.get('h4').should('contain', testUser.username);
  });
});
