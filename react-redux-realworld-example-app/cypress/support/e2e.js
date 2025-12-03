// ***********************************************************
// This file is processed and loaded automatically before your test files.
// ***********************************************************

import './commands'
import '@testing-library/cypress/add-commands'

// Hide fetch/XHR requests from command log
const app = window.top;

if (!app.document.head.querySelector('[data-hide-command-log-request]')) {
  const style = app.document.createElement('style');
  style.innerHTML =
    '.command-name-request, .command-name-xhr { display: none }';
  style.setAttribute('data-hide-command-log-request', '');

  app.document.head.appendChild(style);
}

// Preserve cookies between tests using cy.session (Cypress 12+)
// Cookies are now preserved automatically within a session
// Use cy.session() in individual tests if needed

// Global error handler - prevent uncaught exceptions from failing tests
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent Cypress from failing the test
  // Ignore network and API errors
  if (
    err.message.includes('Request failed') || 
    err.message.includes('Network Error') ||
    err.message.includes('NetworkError') ||
    err.message.includes('Failed to fetch') ||
    err.message.includes('ECONNREFUSED') ||
    err.message.includes('socket hang up') ||
    err.message.includes('undefined')
  ) {
    return false;
  }
  
  // Let the test fail for other errors
  return true;
});
