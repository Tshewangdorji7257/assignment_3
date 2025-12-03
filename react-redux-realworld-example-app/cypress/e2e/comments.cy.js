/// <reference types="cypress" />

describe('Comments', () => {
  let testArticle;

  before(() => {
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
          testArticle = article;
        });
      });
    });
  });

  after(() => {
    if (testArticle) {
      cy.deleteArticle(testArticle.slug);
    }
  });

  beforeEach(() => {
    cy.fixture('users').then((users) => {
      const { email, password } = users.testUser1;
      cy.loginUser(email, password);
    });
    cy.visit(`/article/${testArticle.slug}`);
    cy.scrollTo('bottom');
  });

  it('should display comment form when logged in', () => {
    cy.get('.comment-form').should('be.visible');
    cy.get('textarea[placeholder*="comment"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');
  });

  it('should successfully post a comment', () => {
    const commentText = 'This is a test comment ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    // Wait for comment to appear
    cy.wait(1000);

    // Verify comment appears in list
    cy.get('.comment').should('contain', commentText);
  });

  it('should display comment author and date', () => {
    const commentText = 'Comment with metadata ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    cy.get('.comment').first().within(() => {
      cy.get('.comment-author').should('be.visible');
      cy.get('.date-posted').should('be.visible');
    });
  });

  it('should show delete button for own comments', () => {
    const commentText = 'Deletable comment ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    cy.get('.comment').first().within(() => {
      cy.get('.mod-options').should('be.visible');
    });
  });

  it('should successfully delete own comment', () => {
    const commentText = 'Comment to delete ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    // Delete the comment
    cy.get('.comment').first().within(() => {
      cy.get('.mod-options').click();
    });

    cy.wait(1000);

    // Verify comment is removed
    cy.get('.comment').should('not.contain', commentText);
  });

  it('should not show delete button for other users comments', () => {
    // Post comment as testUser1
    const commentText = 'Comment from user1 ' + Date.now();
    cy.addComment(testArticle.slug, commentText);

    // Login as different user
    const timestamp = Date.now();
    cy.registerUser(`other${timestamp}@example.com`, `other${timestamp}`, 'Password123!');
    cy.loginUser(`other${timestamp}@example.com`, 'Password123!');

    cy.visit(`/article/${testArticle.slug}`);
    cy.scrollTo('bottom');

    // Should not see delete button
    cy.get('.comment').first().find('.mod-options').should('not.exist');
  });

  it('should clear comment form after posting', () => {
    const commentText = 'Test clear form ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    // Form should be cleared
    cy.get('textarea[placeholder*="comment"]').should('have.value', '');
  });

  it('should not allow empty comments', () => {
    cy.get('.comment-form button[type="submit"]').click();

    // Should stay on same page
    cy.url().should('include', `/article/${testArticle.slug}`);
  });

  it('should handle long comments', () => {
    const longComment = 'This is a very long comment. '.repeat(50) + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(longComment);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    cy.get('.comment').should('contain', 'very long comment');
  });

  it('should handle special characters in comments', () => {
    const specialComment = 'Comment with special chars: & < > " \' @ # $ % ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(specialComment);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    cy.get('.comment').should('contain', 'special chars');
  });

  it('should display multiple comments in order', () => {
    const comment1 = 'First comment ' + Date.now();
    const comment2 = 'Second comment ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(comment1);
    cy.get('.comment-form button[type="submit"]').click();
    cy.wait(1000);

    cy.get('textarea[placeholder*="comment"]').type(comment2);
    cy.get('.comment-form button[type="submit"]').click();
    cy.wait(1000);

    cy.get('.comment').should('have.length.at.least', 2);
  });

  it('should not show comment form when not logged in', () => {
    cy.logout();
    cy.visit(`/article/${testArticle.slug}`);
    cy.scrollTo('bottom');

    cy.get('.comment-form textarea').should('not.exist');
    cy.contains('Sign in').should('be.visible');
  });

  it('should have working author links in comments', () => {
    const commentText = 'Comment with author link ' + Date.now();

    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();

    cy.wait(1000);

    cy.get('.comment').first().within(() => {
      cy.get('.comment-author').click();
    });

    cy.url().should('include', '/@');
  });
});
