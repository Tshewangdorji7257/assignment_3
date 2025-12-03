/// <reference types="cypress" />

describe('Edit Article', () => {
  let createdArticle;

  beforeEach(() => {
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

  afterEach(() => {
    if (createdArticle) {
      cy.deleteArticle(createdArticle.slug);
    }
  });

  it('should display edit form with existing article data', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    cy.get('input[placeholder="Article Title"]').should('have.value', createdArticle.title);
    cy.get('input[placeholder="What\'s this article about?"]').should('have.value', createdArticle.description);
    cy.get('textarea[placeholder="Write your article (in markdown)"]').should('have.value', createdArticle.body);
  });

  it('should successfully update article title', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const newTitle = 'Updated Article Title ' + Date.now();

    cy.get('input[placeholder="Article Title"]').clear().type(newTitle);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
    cy.get('h1').should('contain', newTitle);
  });

  it('should successfully update article description', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const newDescription = 'Updated description ' + Date.now();

    cy.get('input[placeholder="What\'s this article about?"]').clear().type(newDescription);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
  });

  it('should successfully update article body', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const newBody = 'This is completely new content for the article body. ' + Date.now();

    cy.get('textarea[placeholder="Write your article (in markdown)"]').clear().type(newBody);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
    cy.get('.article-content').should('contain', 'completely new content');
  });

  it('should successfully update article tags', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    cy.get('input[placeholder="Enter tags"]').clear().type('newtag1 newtag2');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
    cy.get('.tag-list').should('contain', 'newtag1');
  });

  it('should update all fields at once', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const timestamp = Date.now();
    const newTitle = `Fully Updated Article ${timestamp}`;
    const newDescription = `New description ${timestamp}`;
    const newBody = `New body content ${timestamp}`;

    cy.get('input[placeholder="Article Title"]').clear().type(newTitle);
    cy.get('input[placeholder="What\'s this article about?"]').clear().type(newDescription);
    cy.get('textarea[placeholder="Write your article (in markdown)"]').clear().type(newBody);
    cy.get('input[placeholder="Enter tags"]').clear().type('updated edited');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
    cy.get('h1').should('contain', newTitle);
  });

  it('should not allow editing another users article', () => {
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');
    cy.loginUser(`other${timestamp}@example.com`, 'Password123!');

    cy.visit(`/editor/${createdArticle.slug}`, { failOnStatusCode: false });

    // Should redirect or show error
    cy.url().should('not.include', `/editor/${createdArticle.slug}`);
  });

  it('should show validation error for empty title', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    cy.get('input[placeholder="Article Title"]').clear();
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/editor');
  });

  it('should navigate to edit from article page', () => {
    cy.visit(`/article/${createdArticle.slug}`);

    cy.get('button').contains('Edit Article').click();

    cy.url().should('include', `/editor/${createdArticle.slug}`);
  });

  it('should preserve markdown formatting', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const markdownContent = '# Heading\n\n**Bold** and *italic*\n\n- List item';

    cy.get('textarea[placeholder="Write your article (in markdown)"]').clear().type(markdownContent);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
  });

  it('should handle special characters in updated content', () => {
    cy.visit(`/editor/${createdArticle.slug}`);

    const specialTitle = 'Title with & special < characters > "quotes"';

    cy.get('input[placeholder="Article Title"]').clear().type(specialTitle);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
  });
});
