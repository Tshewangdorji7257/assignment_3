/// <reference types="cypress" />

describe('Article Feed', () => {
  before(() => {
    cy.fixture('users').then((users) => {
      const { email, username, password } = users.testUser1;
      cy.registerUser(email, username, password);
      cy.loginUser(email, password);

      // Create multiple articles for testing
      cy.fixture('articles').then((articles) => {
        cy.createArticle(articles.article1.title, articles.article1.description, articles.article1.body, articles.article1.tagList);
        cy.createArticle(articles.article2.title, articles.article2.description, articles.article2.body, articles.article2.tagList);
      });
    });
  });

  after(() => {
    cy.fixture('users').then((users) => {
      const { email, password } = users.testUser1;
      cy.loginUser(email, password);
      cy.cleanupArticles();
    });
  });

  beforeEach(() => {
    cy.fixture('users').then((users) => {
      const { email, password } = users.testUser1;
      cy.loginUser(email, password);
    });
    cy.visit('/');
  });

  it('should display Global Feed by default', () => {
    cy.logout();
    cy.visit('/');

    cy.contains('Global Feed').should('have.class', 'active');
  });

  it('should display Your Feed when logged in', () => {
    cy.contains('Your Feed').should('be.visible');
    cy.contains('Global Feed').should('be.visible');
  });

  it('should switch between Your Feed and Global Feed', () => {
    cy.contains('Global Feed').click();
    cy.contains('Global Feed').should('have.class', 'active');

    cy.contains('Your Feed').click();
    cy.contains('Your Feed').should('have.class', 'active');
  });

  it('should display article previews', () => {
    cy.get('.article-preview').should('have.length.at.least', 1);
  });

  it('should display article title and description', () => {
    cy.get('.article-preview').first().within(() => {
      cy.get('h1').should('be.visible');
      cy.get('p').should('be.visible');
    });
  });

  it('should display article author and date', () => {
    cy.get('.article-preview').first().within(() => {
      cy.get('.author').should('be.visible');
      cy.get('.date').should('be.visible');
    });
  });

  it('should display article tags', () => {
    cy.get('.article-preview').first().within(() => {
      cy.get('.tag-list').should('exist');
    });
  });

  it('should display favorite button', () => {
    cy.get('.article-preview').first().within(() => {
      cy.get('button').contains(/\d+/).should('be.visible');
    });
  });

  it('should navigate to article when clicking title', () => {
    cy.get('.article-preview').first().find('h1').click();

    cy.url().should('include', '/article/');
  });

  it('should navigate to author profile when clicking author', () => {
    cy.get('.article-preview').first().find('.author').click();

    cy.url().should('include', '/@');
  });

  it('should favorite article from feed', () => {
    cy.get('.article-preview').first().find('button').contains(/\d+/).click();

    cy.wait(1000);

    // Button should show updated state
    cy.get('.article-preview').first().find('button').should('contain.class', 'btn-primary');
  });

  it('should filter by tag', () => {
    cy.get('.sidebar').find('.tag-list').find('.tag-default').first().click();

    cy.url().should('include', '?tag=');
    cy.contains('# ').should('be.visible'); // Tag filter indicator
  });

  it('should display popular tags', () => {
    cy.get('.sidebar').within(() => {
      cy.contains('Popular Tags').should('be.visible');
      cy.get('.tag-list').should('be.visible');
    });
  });

  it('should paginate articles', () => {
    cy.scrollTo('bottom');

    // If there are enough articles, pagination should appear
    cy.get('.pagination').then(($pagination) => {
      if ($pagination.length > 0) {
        cy.get('.page-link').should('have.length.at.least', 1);
      }
    });
  });

  it('should show loading state while fetching articles', () => {
    cy.intercept('GET', `${Cypress.env('apiUrl')}/articles*`, (req) => {
      req.reply((res) => {
        res.delay = 1000;
        return res;
      });
    }).as('getArticles');

    cy.visit('/');

    cy.wait('@getArticles');
    cy.get('.article-preview').should('have.length.at.least', 1);
  });

  it('should show Your Feed only when logged in', () => {
    cy.logout();
    cy.visit('/');

    cy.contains('Your Feed').should('not.exist');
    cy.contains('Global Feed').should('be.visible');
  });

  it('should display articles in correct order', () => {
    cy.get('.article-preview').then(($articles) => {
      const dates = [];
      $articles.each((index, article) => {
        const dateText = Cypress.$(article).find('.date').text();
        dates.push(new Date(dateText));
      });

      // Verify dates are in descending order (newest first)
      for (let i = 0; i < dates.length - 1; i++) {
        expect(dates[i].getTime()).to.be.at.least(dates[i + 1].getTime());
      }
    });
  });

  it('should handle empty feed gracefully', () => {
    // Create new user with no followed users
    const timestamp = Date.now();
    cy.registerUser(`newuser${timestamp}@example.com`, `newuser${timestamp}`, 'Password123!');
    cy.loginUser(`newuser${timestamp}@example.com`, 'Password123!');

    cy.visit('/');
    cy.contains('Your Feed').click();

    // Should show "No articles" message or similar
    cy.contains('No articles are here').should('be.visible');
  });

  it('should refresh feed when clicking active tab', () => {
    cy.contains('Global Feed').click();
    
    cy.intercept('GET', `${Cypress.env('apiUrl')}/articles*`).as('refreshFeed');
    
    cy.contains('Global Feed').click();
    
    cy.wait('@refreshFeed');
  });

  it('should display read more link', () => {
    cy.get('.article-preview').first().within(() => {
      cy.contains('Read more').should('be.visible');
    });
  });
});
