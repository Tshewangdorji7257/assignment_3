/// <reference types="cypress" />

describe('Complete User Journey', () => {
  let timestamp;
  let newUser;

  before(() => {
    timestamp = Date.now();
    newUser = {
      email: `journey${timestamp}@example.com`,
      username: `journeyuser${timestamp}`,
      password: 'JourneyPassword123!'
    };
  });

  it('should complete full user journey from registration to article interaction', () => {
    // Step 1: Visit home page
    cy.visit('/');
    cy.contains('conduit').should('be.visible');

    // Step 2: Navigate to registration
    cy.contains('Sign up').click();
    cy.url().should('include', '/register');

    // Step 3: Register new account
    cy.get('input[placeholder="Username"]').type(newUser.username);
    cy.get('input[type="email"]').type(newUser.email);
    cy.get('input[type="password"]').type(newUser.password);
    cy.get('button[type="submit"]').click();

    // Step 4: Verify successful registration and redirect
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);
    cy.get('.nav-link').should('contain', newUser.username);

    // Step 5: Browse Global Feed
    cy.contains('Global Feed').click();
    cy.get('.article-preview').should('have.length.at.least', 1);

    // Step 6: Click on a popular tag
    cy.get('.sidebar .tag-list .tag-default').first().then(($tag) => {
      const tagName = $tag.text().trim();
      $tag.click();
      cy.url().should('include', `?tag=${tagName}`);
    });

    // Step 7: Return to home
    cy.contains('Home').click();
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);

    // Step 8: Create a new article
    cy.contains('New Article').click();
    cy.url().should('include', '/editor');

    const articleData = {
      title: `Journey Test Article ${timestamp}`,
      description: 'This article was created during a user journey test',
      body: `# Journey Test\n\nThis is a comprehensive test of the complete user journey.\n\n## Features Tested\n\n- User registration\n- Article creation\n- Comments\n- Favorites\n- Profile viewing\n\nCreated at: ${new Date().toISOString()}`,
      tags: 'journey testing e2e'
    };

    cy.get('input[placeholder="Article Title"]').type(articleData.title);
    cy.get('input[placeholder="What\'s this article about?"]').type(articleData.description);
    cy.get('textarea[placeholder="Write your article (in markdown)"]').type(articleData.body);
    cy.get('input[placeholder="Enter tags"]').type(articleData.tags);
    cy.get('button[type="submit"]').click();

    // Step 9: Verify article was created
    cy.url().should('include', '/article/');
    cy.get('h1').should('contain', articleData.title);

    // Step 10: Add a comment
    cy.scrollTo('bottom');
    const commentText = `Great article! Posted at ${new Date().toLocaleTimeString()}`;
    cy.get('textarea[placeholder*="comment"]').type(commentText);
    cy.get('.comment-form button[type="submit"]').click();
    cy.wait(1000);
    cy.get('.comment').should('contain', commentText);

    // Step 11: Favorite the article
    cy.scrollTo('top');
    cy.get('button').contains('Favorite').click();
    cy.wait(1000);
    cy.get('button').contains('Unfavorite').should('be.visible');

    // Step 12: Navigate to home and verify article appears
    cy.contains('Home').click();
    cy.contains('Global Feed').click();
    cy.get('.article-preview').should('contain', articleData.title);

    // Step 13: View own profile
    cy.get('.nav-link').contains(newUser.username).click();
    cy.url().should('include', `/@${newUser.username}`);
    cy.get('h4').should('contain', newUser.username);

    // Step 14: Verify article appears in profile
    cy.contains('My Articles').click();
    cy.get('.article-preview').should('contain', articleData.title);

    // Step 15: Check favorited articles
    cy.contains('Favorited Articles').click();
    cy.get('.article-preview').should('contain', articleData.title);

    // Step 16: Edit profile settings
    cy.contains('Settings').click();
    cy.url().should('include', '/settings');

    const updatedBio = `Updated bio at ${new Date().toLocaleTimeString()}`;
    cy.get('textarea[placeholder="Short bio about you"]').clear().type(updatedBio);
    cy.get('button[type="submit"]').click();

    // Step 17: Verify profile update
    cy.wait(1000);
    cy.get('.nav-link').contains(newUser.username).click();
    cy.get('.user-info').should('contain', updatedBio);

    // Step 18: Edit the article
    cy.visit(`/@${newUser.username}`);
    cy.get('.article-preview').first().find('h1').click();
    cy.get('button').contains('Edit Article').click();

    const updatedTitle = `${articleData.title} (Updated)`;
    cy.get('input[placeholder="Article Title"]').clear().type(updatedTitle);
    cy.get('button[type="submit"]').click();

    // Step 19: Verify article update
    cy.get('h1').should('contain', '(Updated)');

    // Step 20: Delete comment
    cy.scrollTo('bottom');
    cy.get('.comment').first().find('.mod-options').click();
    cy.wait(1000);

    // Step 21: Unfavorite article
    cy.scrollTo('top');
    cy.get('button').contains('Unfavorite').click();
    cy.wait(1000);
    cy.get('button').contains('Favorite').should('be.visible');

    // Step 22: Delete the article
    cy.get('button').contains('Delete Article').click();
    cy.wait(1000);

    // Step 23: Verify redirect after deletion
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);

    // Step 24: Verify article no longer exists
    cy.visit(`/@${newUser.username}`);
    cy.contains('My Articles').click();
    cy.get('.article-preview').should('not.contain', updatedTitle);

    // Step 25: Logout
    cy.contains('Settings').click();
    cy.get('button').contains('logout').click();

    // Step 26: Verify logged out
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);
    cy.contains('Sign in').should('be.visible');
    cy.contains('Sign up').should('be.visible');

    // Step 27: Login again
    cy.contains('Sign in').click();
    cy.get('input[type="email"]').type(newUser.email);
    cy.get('input[type="password"]').type(newUser.password);
    cy.get('button[type="submit"]').click();

    // Step 28: Verify successful login
    cy.url().should('eq', `${Cypress.config().baseUrl}/`);
    cy.get('.nav-link').should('contain', newUser.username);

    // Journey complete!
    cy.log('✅ Complete user journey test passed successfully!');
  });

  it('should handle following and unfollowing users in journey', () => {
    // Create two users
    const user1 = {
      email: `user1${timestamp}@example.com`,
      username: `user1${timestamp}`,
      password: 'Password123!'
    };

    const user2 = {
      email: `user2${timestamp}@example.com`,
      username: `user2${timestamp}`,
      password: 'Password123!'
    };

    // Register user1
    cy.registerUser(user1.email, user1.username, user1.password);
    cy.loginUser(user1.email, user1.password);

    // User1 creates an article
    cy.createArticle('Article by User1', 'Description', 'Body content', ['test']);

    // Register and login as user2
    cy.registerUser(user2.email, user2.username, user2.password);
    cy.loginUser(user2.email, user2.password);

    // Visit user1's profile
    cy.visit(`/@${user1.username}`);

    // Follow user1
    cy.get('button').contains('Follow').click();
    cy.wait(1000);
    cy.get('button').contains('Unfollow').should('be.visible');

    // Check Your Feed
    cy.visit('/');
    cy.contains('Your Feed').click();
    cy.get('.article-preview').should('contain', 'Article by User1');

    // Unfollow user1
    cy.visit(`/@${user1.username}`);
    cy.get('button').contains('Unfollow').click();
    cy.wait(1000);
    cy.get('button').contains('Follow').should('be.visible');

    // Cleanup
    cy.loginUser(user1.email, user1.password);
    cy.cleanupArticles();
  });

  it('should handle article interaction journey', () => {
    // Register user
    const user = {
      email: `interact${timestamp}@example.com`,
      username: `interact${timestamp}`,
      password: 'Password123!'
    };

    cy.registerUser(user.email, user.username, user.password);
    cy.loginUser(user.email, user.password);

    // Create article
    cy.createArticle('Interaction Test', 'Test interaction', 'Content here', ['interact', 'test']);

    // Visit home
    cy.visit('/');

    // Find and click article from feed
    cy.contains('Interaction Test').click();
    cy.url().should('include', '/article/');

    // Add multiple comments
    cy.scrollTo('bottom');
    cy.get('textarea[placeholder*="comment"]').type('First comment');
    cy.get('.comment-form button[type="submit"]').click();
    cy.wait(1000);

    cy.get('textarea[placeholder*="comment"]').type('Second comment');
    cy.get('.comment-form button[type="submit"]').click();
    cy.wait(1000);

    // Verify both comments exist
    cy.get('.comment').should('have.length.at.least', 2);

    // Favorite article
    cy.scrollTo('top');
    cy.get('button').contains('Favorite').click();
    cy.wait(1000);

    // Go to profile and check favorited tab
    cy.visit(`/@${user.username}`);
    cy.contains('Favorited Articles').click();
    cy.get('.article-preview').should('contain', 'Interaction Test');

    // Cleanup
    cy.cleanupArticles();
  });
});
