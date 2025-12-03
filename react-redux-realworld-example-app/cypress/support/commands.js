// ***********************************************
// Custom Cypress Commands for RealWorld App
// ***********************************************

/**
 * Register a new user
 * @example cy.registerUser('john@example.com', 'john', 'password123')
 */
Cypress.Commands.add('registerUser', (email, username, password) => {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/users`,
    body: {
      user: {
        email: email,
        username: username,
        password: password
      }
    },
    failOnStatusCode: false
  }).then((response) => {
    if (response.status === 200 || response.status === 201) {
      // Store token if registration successful
      if (response.body.user && response.body.user.token) {
        cy.window().then((win) => {
          win.localStorage.setItem('jwt', response.body.user.token);
        });
      }
    }
    return response;
  });
});

/**
 * Login user via API
 * @example cy.loginUser('john@example.com', 'password123')
 */
Cypress.Commands.add('loginUser', (email, password) => {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/users/login`,
    body: {
      user: {
        email: email,
        password: password
      }
    }
  }).then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.user.token).to.exist;
    
    // Store JWT token in localStorage
    cy.window().then((win) => {
      win.localStorage.setItem('jwt', response.body.user.token);
    });
    
    return response.body.user;
  });
});

/**
 * Login user via UI
 * @example cy.loginViaUI('john@example.com', 'password123')
 */
Cypress.Commands.add('loginViaUI', (email, password) => {
  cy.visit('/login');
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.get('button[type="submit"]').click();
  
  // Wait for redirect to home page
  cy.url().should('include', '/');
  cy.contains('Your Feed').should('be.visible');
});

/**
 * Register user via UI
 * @example cy.registerViaUI('john@example.com', 'john', 'password123')
 */
Cypress.Commands.add('registerViaUI', (email, username, password) => {
  cy.visit('/register');
  cy.get('input[placeholder="Username"]').type(username);
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.get('button[type="submit"]').click();
});

/**
 * Logout user
 * @example cy.logout()
 */
Cypress.Commands.add('logout', () => {
  cy.window().then((win) => {
    win.localStorage.removeItem('jwt');
  });
  cy.visit('/');
});

/**
 * Create an article via API
 * @example cy.createArticle('Test Title', 'Test description', 'Test body', ['tag1', 'tag2'])
 */
Cypress.Commands.add('createArticle', (title, description, body, tags = []) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/articles`,
      headers: {
        Authorization: `Token ${token}`
      },
      body: {
        article: {
          title: title,
          description: description,
          body: body,
          tagList: tags
        }
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      return response.body.article;
    });
  });
});

/**
 * Create an article via UI
 * @example cy.createArticleViaUI('Test Title', 'Test description', 'Test body', 'tag1 tag2')
 */
Cypress.Commands.add('createArticleViaUI', (title, description, body, tags = '') => {
  cy.visit('/editor');
  cy.get('input[placeholder="Article Title"]').type(title);
  cy.get('input[placeholder="What\'s this article about?"]').type(description);
  cy.get('textarea[placeholder="Write your article (in markdown)"]').type(body);
  
  if (tags) {
    cy.get('input[placeholder="Enter tags"]').type(tags);
  }
  
  cy.get('button[type="submit"]').click();
});

/**
 * Delete an article via API
 * @example cy.deleteArticle('article-slug')
 */
Cypress.Commands.add('deleteArticle', (slug) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/articles/${slug}`,
      headers: {
        Authorization: `Token ${token}`
      },
      failOnStatusCode: false
    });
  });
});

/**
 * Add comment to article via API
 * @example cy.addComment('article-slug', 'This is a test comment')
 */
Cypress.Commands.add('addComment', (slug, body) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/articles/${slug}/comments`,
      headers: {
        Authorization: `Token ${token}`
      },
      body: {
        comment: {
          body: body
        }
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      return response.body.comment;
    });
  });
});

/**
 * Favorite an article via API
 * @example cy.favoriteArticle('article-slug')
 */
Cypress.Commands.add('favoriteArticle', (slug) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/articles/${slug}/favorite`,
      headers: {
        Authorization: `Token ${token}`
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      return response.body.article;
    });
  });
});

/**
 * Unfavorite an article via API
 * @example cy.unfavoriteArticle('article-slug')
 */
Cypress.Commands.add('unfavoriteArticle', (slug) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/articles/${slug}/favorite`,
      headers: {
        Authorization: `Token ${token}`
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      return response.body.article;
    });
  });
});

/**
 * Follow a user via API
 * @example cy.followUser('john')
 */
Cypress.Commands.add('followUser', (username) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/profiles/${username}/follow`,
      headers: {
        Authorization: `Token ${token}`
      }
    });
  });
});

/**
 * Unfollow a user via API
 * @example cy.unfollowUser('john')
 */
Cypress.Commands.add('unfollowUser', (username) => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    return cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/profiles/${username}/follow`,
      headers: {
        Authorization: `Token ${token}`
      }
    });
  });
});

/**
 * Clean up test data - delete all articles created by current user
 * @example cy.cleanupArticles()
 */
Cypress.Commands.add('cleanupArticles', () => {
  return cy.window().then((win) => {
    const token = win.localStorage.getItem('jwt');
    
    // Get current user's articles
    return cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/user`,
      headers: {
        Authorization: `Token ${token}`
      }
    }).then((userResponse) => {
      const username = userResponse.body.user.username;
      
      // Get user's articles
      return cy.request({
        method: 'GET',
        url: `${Cypress.env('apiUrl')}/articles?author=${username}`,
        headers: {
          Authorization: `Token ${token}`
        }
      }).then((articlesResponse) => {
        const articles = articlesResponse.body.articles;
        
        // Delete each article
        articles.forEach((article) => {
          cy.deleteArticle(article.slug);
        });
      });
    });
  });
});

/**
 * Generate unique email for testing
 * @example cy.generateEmail() // returns test-1234567890@example.com
 */
Cypress.Commands.add('generateEmail', () => {
  const timestamp = Date.now();
  return `test-${timestamp}@example.com`;
});

/**
 * Generate unique username for testing
 * @example cy.generateUsername() // returns testuser1234567890
 */
Cypress.Commands.add('generateUsername', () => {
  const timestamp = Date.now();
  return `testuser${timestamp}`;
});

/**
 * Wait for API call to complete
 * @example cy.waitForAPI('@getArticles')
 */
Cypress.Commands.add('waitForAPI', (alias) => {
  cy.wait(alias).its('response.statusCode').should('be.oneOf', [200, 201, 204]);
});

/**
 * Check if element is in viewport
 * @example cy.get('.article').isInViewport()
 */
Cypress.Commands.add('isInViewport', { prevSubject: true }, (subject) => {
  const rect = subject[0].getBoundingClientRect();
  
  expect(rect.top).to.be.lessThan(window.innerHeight);
  expect(rect.bottom).to.be.greaterThan(0);
  expect(rect.left).to.be.lessThan(window.innerWidth);
  expect(rect.right).to.be.greaterThan(0);
  
  return subject;
});
