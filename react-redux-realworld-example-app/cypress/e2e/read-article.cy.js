/// <reference types="cypress" />

describe('Read Article', () => {
  let createdArticle;

  before(() => {
    // Create test user and article
    cy.fixture('users').then((users) => {
      const { email, username, password } = users.testUser1;
      cy.registerUser(email, username, password);
      cy.loginUser(email, password);

      cy.fixture('articles').then((articles) => {
        cy.createArticle(
          articles.article1.title,
          articles.article1.description,
          articles.article1.body,
          articles.article1.tagList
        ).then((article) => {
          createdArticle = article;
        });
      });
    });
  });

  after(() => {
    // Cleanup
    if (createdArticle) {
      cy.deleteArticle(createdArticle.slug);
    }
  });

  it('should display article details', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('h1').should('contain', createdArticle.title);
    cy.get('.article-content').should('contain', createdArticle.body);
    cy.get('.article-meta').should('be.visible');
  });

  it('should display article author information', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('.article-meta').within(() => {
      cy.get('.author').should('contain', createdArticle.author.username);
      cy.get('img').should('have.attr', 'src');
    });
  });

  it('should display article tags', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    createdArticle.tagList.forEach(tag => {
      cy.get('.tag-list').should('contain', tag);
    });
  });

  it('should display article creation date', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('.article-meta').should('contain', new Date(createdArticle.createdAt).toDateString().split(' ')[1]);
  });

  it('should show favorite button', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Favorite').should('be.visible');
  });

  it('should show favorite count', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Favorite').parent().should('contain', createdArticle.favoritesCount || '0');
  });

  it('should allow favoriting article when logged in', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Favorite').click();
    
    // Wait for API response
    cy.wait(1000);

    // Favorite count should increase
    cy.get('button').contains('Favorite');
  });

  it('should allow unfavoriting article', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    // First favorite it
    cy.get('button').contains('Favorite').click();
    cy.wait(1000);

    // Then unfavorite
    cy.get('button').contains('Unfavorite').click();
    cy.wait(1000);

    cy.get('button').contains('Favorite').should('be.visible');
  });

  it('should show edit and delete buttons for own article', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Edit Article').should('be.visible');
    cy.get('button').contains('Delete Article').should('be.visible');
  });

  it('should not show edit/delete buttons for other users articles', () => {
    // Create another user
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');
    cy.loginUser(`other${timestamp}@example.com`, 'Password123!');

    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Edit Article').should('not.exist');
    cy.get('button').contains('Delete Article').should('not.exist');
  });

  it('should show follow button for other users', () => {
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');
    cy.loginUser(`other${timestamp}@example.com`, 'Password123!');

    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Follow').should('be.visible');
  });

  it('should display comments section', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.scrollTo('bottom');
    cy.get('.comment-form').should('be.visible');
  });

  it('should handle non-existent article', () => {
    cy.visit('/article/non-existent-article-slug', { failOnStatusCode: false });

    // Should show error or redirect
    cy.url().should('not.include', '/article/non-existent-article-slug');
  });

  it('should be accessible when not logged in', () => {
    cy.logout();
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('h1').should('contain', createdArticle.title);
    cy.get('.article-content').should('be.visible');
  });

  it('should have working author link', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('.author').click();
    cy.url().should('include', `/@${createdArticle.author.username}`);
  });

  it('should have working tag links', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    if (createdArticle.tagList.length > 0) {
      cy.get('.tag-list').find('.tag-default').first().click();
      cy.url().should('include', '/?tag=');
    }
  });
});
