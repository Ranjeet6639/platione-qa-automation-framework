/**
 * framework/utils/EnvConfig.js
 *
 * Centralized environment configuration. Reads process.env.TEST_ENV
 * (defaults to 'qa') and returns the matching config block.
 *
 * Why centralized instead of scattered process.env reads:
 *  - One file to update when a new environment is added
 *  - Prevents typos like process.env.API_URL vs process.env.API_BASE_URL
 *    showing up differently across test files
 *  - Makes CI/CD trivial: just set TEST_ENV=staging before `npm test`
 *
 * Real Platione environments would point at real Spring Boot + MySQL
 * deployments; here `qa` points at our local mock server so the framework
 * is runnable out of the box. staging/prod-like are included to show how
 * the same structure scales - see README "Environment Management".
 */

const ENVIRONMENTS = {
  qa: {
    name: 'qa',
    apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:4000/api',
    uiBaseUrl: process.env.UI_BASE_URL || 'http://localhost:4000',
    db: {
      // Points at the local sql.js file-backed DB for the QA environment.
      file: './data/seeders/db/qa.sqlite',
    },
    credentials: {
      username: 'qa.engineer@platione.com',
      password: 'Test@1234',
    },
  },
  staging: {
    name: 'staging',
    apiBaseUrl: process.env.API_BASE_URL || 'https://staging-api.platione.example.com/api',
    uiBaseUrl: process.env.UI_BASE_URL || 'https://staging.platione.example.com',
    db: {
      file: './data/seeders/db/staging.sqlite',
    },
    credentials: {
      username: process.env.STAGING_USERNAME || '',
      password: process.env.STAGING_PASSWORD || '',
    },
  },
  prod_like: {
    name: 'prod_like',
    apiBaseUrl: process.env.API_BASE_URL || 'https://prodlike-api.platione.example.com/api',
    uiBaseUrl: process.env.UI_BASE_URL || 'https://prodlike.platione.example.com',
    db: {
      file: './data/seeders/db/prodlike.sqlite',
    },
    credentials: {
      username: process.env.PRODLIKE_USERNAME || '',
      password: process.env.PRODLIKE_PASSWORD || '',
    },
  },
};

function getEnvConfig() {
  const envName = process.env.TEST_ENV || 'qa';
  const config = ENVIRONMENTS[envName];
  if (!config) {
    throw new Error(`Unknown TEST_ENV "${envName}". Valid options: ${Object.keys(ENVIRONMENTS).join(', ')}`);
  }
  return config;
}

module.exports = { getEnvConfig, ENVIRONMENTS };
