/// <reference types="cypress" />

describe('Create Article', () => {
  beforeEach(() => {
    // Login before each test
    cy.fixture('users').then((users) => {
      const { email, username, password } = users.testUser1;
      cy.registerUser(email, username, password);
      cy.loginUser(email, password);
    });
    cy.visit('/editor');
  });

  afterEach(() => {
    // Clean up created articles
    cy.cleanupArticles();
  });

  it('should display article editor form', () => {
    cy.get('input[placeholder="Article Title"]').should('be.visible');
    cy.get('input[placeholder="What\'s this article about?"]').should('be.visible');
    cy.get('textarea[placeholder="Write your article (in markdown)"]').should('be.visible');
    cy.get('input[placeholder="Enter tags"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible').and('contain', 'Publish Article');
  });

  it('should successfully create an article', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.article1;

      cy.get('input[placeholder="Article Title"]').type(article.title);
      cy.get('input[placeholder="What\'s this article about?"]').type(article.description);
      cy.get('textarea[placeholder="Write your article (in markdown)"]').type(article.body);
      cy.get('input[placeholder="Enter tags"]').type(article.tagList.join(' '));
      cy.get('button[type="submit"]').click();

      // Should redirect to article page
      cy.url().should('include', '/article/');

      // Verify article content
      cy.get('h1').should('contain', article.title);
      cy.get('.article-content').should('contain', article.body);
      
      // Verify tags
      article.tagList.forEach(tag => {
        cy.get('.tag-list').should('contain', tag);
      });
    });
  });

  it('should create article without tags', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.article1;

      cy.get('input[placeholder="Article Title"]').type(article.title);
      cy.get('input[placeholder="What\'s this article about?"]').type(article.description);
      cy.get('textarea[placeholder="Write your article (in markdown)"]').type(article.body);
      cy.get('button[type="submit"]').click();

      cy.url().should('include', '/article/');
      cy.get('h1').should('contain', article.title);
    });
  });

  it('should show validation error for empty title', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.article1;

      cy.get('input[placeholder="What\'s this article about?"]').type(article.description);
      cy.get('textarea[placeholder="Write your article (in markdown)"]').type(article.body);
      cy.get('button[type="submit"]').click();

      // Should stay on editor
      cy.url().should('include', '/editor');
    });
  });

  it('should show validation error for empty description', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.article1;

      cy.get('input[placeholder="Article Title"]').type(article.title);
      cy.get('textarea[placeholder="Write your article (in markdown)"]').type(article.body);
      cy.get('button[type="submit"]').click();

      cy.url().should('include', '/editor');
    });
  });

  it('should show validation error for empty body', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.article1;

      cy.get('input[placeholder="Article Title"]').type(article.title);
      cy.get('input[placeholder="What\'s this article about?"]').type(article.description);
      cy.get('button[type="submit"]').click();

      cy.url().should('include', '/editor');
    });
  });

  it('should handle long article content', () => {
    cy.fixture('articles').then((articles) => {
      const article = articles.longArticle;

      cy.get('input[placeholder="Article Title"]').type(article.title);
      cy.get('input[placeholder="What\'s this article about?"]').type(article.description);
      cy.get('textarea[placeholder="Write your article (in markdown)"]').type(article.body);
      cy.get('input[placeholder="Enter tags"]').type(article.tagList.join(' '));
      cy.get('button[type="submit"]').click();

      cy.url().should('include', '/article/');
      cy.get('h1').should('contain', article.title);
    });
  });

  it('should handle special characters in title', () => {
    const title = 'Test & Article: "Special" Characters (2024)!';
    const description = 'Testing special characters';
    const body = 'Content with special chars';

    cy.get('input[placeholder="Article Title"]').type(title);
    cy.get('input[placeholder="What\'s this article about?"]').type(description);
    cy.get('textarea[placeholder="Write your article (in markdown)"]').type(body);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
  });

  it('should allow markdown formatting', () => {
    const markdownBody = '# Heading 1\n\n## Heading 2\n\n**Bold text**\n\n*Italic text*\n\n- List item 1\n- List item 2';

    cy.get('input[placeholder="Article Title"]').type('Markdown Test');
    cy.get('input[placeholder="What\'s this article about?"]').type('Testing markdown');
    cy.get('textarea[placeholder="Write your article (in markdown)"]').type(markdownBody);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
  });

  it('should handle multiple tags', () => {
    cy.get('input[placeholder="Article Title"]').type('Multi-tag Article');
    cy.get('input[placeholder="What\'s this article about?"]').type('Testing multiple tags');
    cy.get('textarea[placeholder="Write your article (in markdown)"]').type('Content here');
    cy.get('input[placeholder="Enter tags"]').type('tag1 tag2 tag3 tag4 tag5');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/article/');
    cy.get('.tag-list').should('contain', 'tag1');
  });

  it('should require authentication', () => {
    cy.logout();
    cy.visit('/editor');

    // Should redirect to login or home
    cy.url().should('not.include', '/editor');
  });
});
