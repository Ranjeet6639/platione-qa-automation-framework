/**
 * framework/api/clients/InteractionApiClient.js
 *
 * Encapsulates HTTP calls related to logging and retrieving customer
 * interaction history.
 */

const ApiClient = require('./ApiClient');

class InteractionApiClient extends ApiClient {
  logInteraction(payload) {
    return this.post('/interactions', payload);
  }

  getHistory(contactId) {
    return this.get(`/interactions/${contactId}`);
  }
}

module.exports = InteractionApiClient;
