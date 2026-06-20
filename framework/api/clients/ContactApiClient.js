/**
 * framework/api/clients/ContactApiClient.js
 *
 * Encapsulates every HTTP call related to Contacts. Test files and
 * seeders both depend on this rather than hardcoding paths like
 * '/contacts/' + id - if Platione's API versioning changes (e.g. /v2/contacts)
 * this is the only file that needs updating.
 */

const ApiClient = require('./ApiClient');

class ContactApiClient extends ApiClient {
  createContact(payload) {
    return this.post('/contacts', payload);
  }

  getContact(id) {
    return this.get(`/contacts/${id}`);
  }

  listContacts(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this.get(`/contacts${query ? `?${query}` : ''}`);
  }

  updateContact(id, payload) {
    return this.put(`/contacts/${id}`, payload);
  }

  deleteContact(id) {
    return this.delete(`/contacts/${id}`);
  }
}

module.exports = ContactApiClient;
