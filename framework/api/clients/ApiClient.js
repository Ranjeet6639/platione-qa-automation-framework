/**
 * framework/api/clients/ApiClient.js
 *
 * Base HTTP client wrapping `fetch`. Every API-specific client
 * (ContactApiClient, ActionApiClient, AuthApiClient) extends this rather
 * than each one reimplementing headers/auth/error handling.
 *
 * Why this exists instead of calling fetch() directly in tests:
 *  - Centralizes base URL + auth header logic (change once, applies everywhere)
 *  - Gives a single place to add logging/retries later as the suite grows
 *  - Keeps test files focused on "what" is being tested, not "how" HTTP works
 */

const { getEnvConfig } = require('../../utils/EnvConfig');
const logger = require('../../utils/Logger');

class ApiClient {
  constructor() {
    const env = getEnvConfig();
    this.baseUrl = env.apiBaseUrl;
    this.token = null;
  }

  setAuthToken(token) {
    this.token = token;
  }

  _headers() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;
    return headers;
  }

  async _request(method, path, body) {
    const url = `${this.baseUrl}${path}`;
    logger.debug(`[ApiClient] ${method} ${url}`);

    const response = await fetch(url, {
      method,
      headers: this._headers(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    let payload = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = text;
      }
    }

    return { status: response.status, ok: response.ok, body: payload };
  }

  get(path) {
    return this._request('GET', path);
  }

  post(path, body) {
    return this._request('POST', path, body);
  }

  put(path, body) {
    return this._request('PUT', path, body);
  }

  patch(path, body) {
    return this._request('PATCH', path, body);
  }

  delete(path) {
    return this._request('DELETE', path);
  }
}

module.exports = ApiClient;
