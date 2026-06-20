/**
 * framework/api/clients/ActionApiClient.js
 *
 * Encapsulates HTTP calls related to follow-up Actions (planned calls,
 * emails, meetings) and their status transitions.
 */

const ApiClient = require('./ApiClient');

class ActionApiClient extends ApiClient {
  createAction(payload) {
    return this.post('/actions', payload);
  }

  updateStatus(actionId, status) {
    return this.patch(`/actions/${actionId}/status`, { status });
  }
}

module.exports = ActionApiClient;
