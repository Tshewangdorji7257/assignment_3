const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4100',
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    videosFolder: 'cypress/videos',
    screenshotsFolder: 'cypress/screenshots',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    videoCompression: 32,
    videoUploadOnPasses: false,
    screenshotOnRunFailure: true,
    
    // Command timeout
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    
    // Retry configuration
    retries: {
      runMode: 2,
      openMode: 0,
    },
    
    env: {
      apiUrl: 'http://localhost:8080/api',
      
      // Test user credentials
      testUserEmail: 'testuser@example.com',
      testUserUsername: 'testuser',
      testUserPassword: 'Password123!',
      
      // Another test user for following/unfollowing tests
      testUser2Email: 'testuser2@example.com',
      testUser2Username: 'testuser2',
      testUser2Password: 'Password123!',
    },
  },
  
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
    },
  },
})
