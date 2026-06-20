/**
 * framework/api/clients/AuthApiClient.js
 *
 * Wraps Platione's authentication endpoint. Kept separate from
 * ContactApiClient/ActionApiClient because auth is a cross-cutting
 * concern other clients depend on (they need a token before they can
 * do anything), not a "business" API in its own right.
 */

const ApiClient = require('./ApiClient');

class AuthApiClient extends ApiClient {
  /**
   * Logs in and stores the resulting token on this instance for
   * subsequent authenticated requests.
   */
  async login(username, password) {
    const response = await this.post('/auth/login', { username, password });
    if (response.ok && response.body?.token) {
      this.setAuthToken(response.body.token);
    }
    return response;
  }
}

module.exports = AuthApiClient;
