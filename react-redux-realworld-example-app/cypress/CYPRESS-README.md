# Cypress E2E Testing Guide

## Quick Start

### Prerequisites

1. **Backend Server Running**
   ```bash
   cd c:\Users\Dell\Desktop\assign3\golang-gin-realworld-example-app
   go run hello.go
   ```
   Backend should be running on: http://localhost:8080

2. **Frontend Server Running**
   ```bash
   cd c:\Users\Dell\Desktop\assign3\react-redux-realworld-example-app
   npm start
   ```
   Frontend should be running on: http://localhost:4100

### Running Tests

#### Interactive Mode (Cypress UI)
```bash
cd c:\Users\Dell\Desktop\assign3\react-redux-realworld-example-app
npx cypress open
```
This opens the Cypress Test Runner where you can:
- Click on individual test files to run them
- See tests execute in real-time
- Debug tests easily
- Rerun tests with one click

#### Headless Mode (CI/CD)
```bash
# Run all tests
npx cypress run

# Run specific test file
npx cypress run --spec "cypress/e2e/registration.cy.js"

# Run in specific browser
npx cypress run --browser chrome
npx cypress run --browser firefox
npx cypress run --browser edge

# Generate videos and screenshots
npx cypress run --video
```

---

## Test Suites

### 1. Authentication Tests

#### Registration (`registration.cy.js`)
- ✅ Display registration form
- ✅ Successfully register new user
- ✅ Show error for duplicate username
- ✅ Show error for duplicate email
- ✅ Validate empty fields
- ✅ Validate email format
- ✅ Navigate to login page
- ✅ Handle special characters
- ✅ Keyboard accessibility

**Run**: `npx cypress run --spec "cypress/e2e/registration.cy.js"`

#### Login (`login.cy.js`)
- ✅ Display login form
- ✅ Successfully login with valid credentials
- ✅ Show error for invalid credentials
- ✅ Validate empty fields
- ✅ Persist login after reload
- ✅ Handle different email formats
- ✅ Keyboard accessibility
- ✅ Password security

**Run**: `npx cypress run --spec "cypress/e2e/login.cy.js"`

---

### 2. Article Management Tests

#### Create Article (`create-article.cy.js`)
- ✅ Display article editor form
- ✅ Successfully create article
- ✅ Create article without tags
- ✅ Validate required fields
- ✅ Handle long content
- ✅ Handle special characters
- ✅ Support markdown formatting
- ✅ Handle multiple tags
- ✅ Require authentication

**Run**: `npx cypress run --spec "cypress/e2e/create-article.cy.js"`

#### Read Article (`read-article.cy.js`)
- ✅ Display article details
- ✅ Display author information
- ✅ Display tags
- ✅ Display creation date
- ✅ Show favorite button
- ✅ Allow favoriting/unfavoriting
- ✅ Show edit/delete for own articles
- ✅ Show follow button for others
- ✅ Display comments section
- ✅ Handle non-existent articles
- ✅ Accessible when not logged in

**Run**: `npx cypress run --spec "cypress/e2e/read-article.cy.js"`

#### Edit Article (`edit-article.cy.js`)
- ✅ Display edit form with existing data
- ✅ Update article title
- ✅ Update article description
- ✅ Update article body
- ✅ Update article tags
- ✅ Update all fields at once
- ✅ Prevent editing other users' articles
- ✅ Validate required fields
- ✅ Navigate from article page
- ✅ Preserve markdown formatting

**Run**: `npx cypress run --spec "cypress/e2e/edit-article.cy.js"`

---

### 3. Comments Tests (`comments.cy.js`)
- ✅ Display comment form when logged in
- ✅ Successfully post comment
- ✅ Display comment metadata
- ✅ Show delete button for own comments
- ✅ Successfully delete own comment
- ✅ Hide delete button for others' comments
- ✅ Clear form after posting
- ✅ Prevent empty comments
- ✅ Handle long comments
- ✅ Handle special characters
- ✅ Display multiple comments
- ✅ Require login for commenting

**Run**: `npx cypress run --spec "cypress/e2e/comments.cy.js"`

---

### 4. User Profile Tests

#### User Profile (`user-profile.cy.js`)
- ✅ Display user profile page
- ✅ Display user avatar
- ✅ Show edit button for own profile
- ✅ Show follow button for others
- ✅ Successfully follow/unfollow users
- ✅ Display My Articles tab
- ✅ Display Favorited Articles tab
- ✅ Show user's articles
- ✅ Switch between tabs
- ✅ Navigate from navbar
- ✅ Navigate to settings
- ✅ Handle non-existent users
- ✅ Accessible when not logged in

**Run**: `npx cypress run --spec "cypress/e2e/user-profile.cy.js"`

#### Article Feed (`article-feed.cy.js`)
- ✅ Display Global Feed by default
- ✅ Display Your Feed when logged in
- ✅ Switch between feeds
- ✅ Display article previews
- ✅ Show article metadata
- ✅ Display tags
- ✅ Navigate to article
- ✅ Navigate to author profile
- ✅ Favorite from feed
- ✅ Filter by tag
- ✅ Display popular tags
- ✅ Paginate articles
- ✅ Show loading state
- ✅ Handle empty feed

**Run**: `npx cypress run --spec "cypress/e2e/article-feed.cy.js"`

---

### 5. Complete User Journey (`complete-user-journey.cy.js`)
- ✅ Full journey from registration to deletion
- ✅ Following/unfollowing workflow
- ✅ Article interaction workflow

**Run**: `npx cypress run --spec "cypress/e2e/complete-user-journey.cy.js"`

---

## Cross-Browser Testing

### Chrome
```bash
npx cypress run --browser chrome
```

### Firefox
```bash
# May need to install Firefox support
npx cypress run --browser firefox
```

### Edge
```bash
npx cypress run --browser edge
```

### All Browsers (Sequential)
```bash
npx cypress run --browser chrome; npx cypress run --browser firefox; npx cypress run --browser edge
```

---

## Custom Commands

### Authentication
- `cy.registerUser(email, username, password)` - Register via API
- `cy.loginUser(email, password)` - Login via API
- `cy.loginViaUI(email, password)` - Login via UI
- `cy.registerViaUI(email, username, password)` - Register via UI
- `cy.logout()` - Logout and clear session

### Articles
- `cy.createArticle(title, description, body, tags)` - Create article via API
- `cy.createArticleViaUI(title, description, body, tags)` - Create via UI
- `cy.deleteArticle(slug)` - Delete article via API
- `cy.cleanupArticles()` - Delete all user's articles

### Comments
- `cy.addComment(slug, body)` - Add comment via API

### Interactions
- `cy.favoriteArticle(slug)` - Favorite article
- `cy.unfavoriteArticle(slug)` - Unfavorite article
- `cy.followUser(username)` - Follow user
- `cy.unfollowUser(username)` - Unfollow user

### Utilities
- `cy.generateEmail()` - Generate unique test email
- `cy.generateUsername()` - Generate unique username
- `cy.waitForAPI(alias)` - Wait for API call
- `cy.isInViewport()` - Check if element is visible

---

## Test Configuration

Configuration is in `cypress.config.js`:

```javascript
{
  baseUrl: 'http://localhost:4100',
  env: {
    apiUrl: 'http://localhost:8080/api',
    testUserEmail: 'testuser@example.com',
    testUserUsername: 'testuser',
    testUserPassword: 'Password123!'
  }
}
```

---

## Fixtures (Test Data)

### users.json
Contains test user credentials:
- testUser1
- testUser2
- newUser
- invalidUser

### articles.json
Contains test article data:
- article1
- article2
- article3
- editedArticle
- longArticle

### comments.json
Contains test comment data

---

## Videos and Screenshots

### Videos
After running tests, videos are saved to:
```
cypress/videos/
```

### Screenshots
Screenshots of failures are saved to:
```
cypress/screenshots/
```

---

## Debugging Tests

### Using Cypress UI
1. Open Cypress: `npx cypress open`
2. Click on test file
3. Use Chrome DevTools
4. Add `cy.pause()` in test to pause execution
5. Use `.debug()` command: `cy.get('.element').debug()`

### Using Console
```javascript
cy.get('.element').then(($el) => {
  console.log($el);
  debugger; // Add breakpoint here
});
```

---

## Troubleshooting

### Backend Not Running
**Error**: `cy.visit() failed trying to load http://localhost:4100`

**Solution**:
```bash
cd golang-gin-realworld-example-app
go run hello.go
```

### Frontend Not Running
**Error**: Connection refused

**Solution**:
```bash
cd react-redux-realworld-example-app
npm start
```

### Tests Timing Out
**Solution**: Increase timeout in `cypress.config.js`:
```javascript
defaultCommandTimeout: 15000
```

### Database Errors
**Error**: SQL database is closed

**Solution**: Restart backend server

### Flaky Tests
**Solution**: Add explicit waits:
```javascript
cy.wait(1000); // Wait 1 second
cy.get('.element').should('be.visible');
```

---

## Best Practices

### ✅ DO
- Use fixtures for test data
- Use custom commands for common actions
- Clean up test data after tests
- Use meaningful test descriptions
- Test one thing per test
- Use `.should()` assertions
- Wait for elements to be visible

### ❌ DON'T
- Don't use fixed `cy.wait(time)` when possible
- Don't test implementation details
- Don't rely on test execution order
- Don't share state between tests
- Don't use arbitrary selectors

---

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Cypress Tests

on: [push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: npm ci
      - name: Start backend
        run: |
          cd golang-gin-realworld-example-app
          go run hello.go &
      - name: Start frontend
        run: |
          npm start &
          npx wait-on http://localhost:4100
      - name: Run Cypress tests
        run: npx cypress run
      - name: Upload videos
        uses: actions/upload-artifact@v2
        if: always()
        with:
          name: cypress-videos
          path: cypress/videos
```

---

## Performance Tips

1. **Run tests in parallel** (Cypress Cloud):
   ```bash
   npx cypress run --record --parallel
   ```

2. **Run specific specs**:
   ```bash
   npx cypress run --spec "cypress/e2e/login.cy.js,cypress/e2e/registration.cy.js"
   ```

3. **Disable video recording**:
   ```bash
   npx cypress run --video false
   ```

4. **Use API commands** instead of UI for setup

---

## Test Coverage

Total Test Files: **9**  
Total Test Cases: **150+**

| Category | Test Files | Approx. Tests |
|----------|------------|---------------|
| Authentication | 2 | 25 |
| Articles | 3 | 50 |
| Comments | 1 | 15 |
| User/Profile | 2 | 30 |
| User Journey | 1 | 3 |

---

## Additional Resources

- [Cypress Documentation](https://docs.cypress.io/)
- [Cypress Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Cypress API Reference](https://docs.cypress.io/api/table-of-contents)
- [Testing Library](https://testing-library.com/docs/cypress-testing-library/intro/)

---

## Support

For issues or questions:
1. Check Cypress docs
2. Check test output and screenshots
3. Review error messages
4. Check backend/frontend logs

**Happy Testing! 🚀**
