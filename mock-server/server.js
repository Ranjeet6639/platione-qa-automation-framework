/**
 * mock-server/server.js
 *
 * Lightweight mock of Platione's Spring Boot REST API surface.
 *
 * WHY THIS EXISTS:
 * The real Platione backend (Java Spring Boot + MySQL) isn't available to us
 * at assignment time. Rather than write a framework that only "looks" correct
 * on paper, this mock server gives the framework something real to talk to,
 * so every API test in /tests/api actually executes against live HTTP
 * endpoints with real request/response cycles, status codes, and validation.
 *
 * In a real onboarding scenario, this same mock server doubles as a contract
 * stub that backend engineers can run against while frontend/QA work proceeds
 * in parallel - a common pattern for decoupling FE/QA from BE delivery.
 *
 * Endpoints intentionally mirror what's described in the assignment:
 *   POST   /api/auth/login
 *   GET    /api/contacts
 *   POST   /api/contacts
 *   GET    /api/contacts/:id
 *   PUT    /api/contacts/:id
 *   DELETE /api/contacts/:id
 *   POST   /api/actions
 *   PATCH  /api/actions/:id/status
 *   POST   /api/interactions
 *   GET    /api/interactions/:contactId
 */

const express = require('express');
const app = express();
app.use(express.json());

// ---- In-memory "database" (simulates MySQL for mock purposes) ----
let contacts = [];
let actions = [];
let interactions = [];
let nextId = { contact: 1, action: 1, interaction: 1 };

const VALID_TOKEN = 'mock-jwt-token-qa-framework';

// ---- Auth middleware for protected routes ----
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (authHeader !== `Bearer ${VALID_TOKEN}`) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Missing or invalid token' });
  }
  next();
}

// ---- Auth ----
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'qa.engineer@platione.com' && password === 'Test@1234') {
    return res.status(200).json({
      token: VALID_TOKEN,
      user: { username, role: 'QA_AUTOMATION' },
    });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});

// ---- Contacts ----
app.get('/api/contacts', requireAuth, (req, res) => {
  const { leadStatus } = req.query;
  let result = contacts;
  if (leadStatus) {
    result = contacts.filter((c) => c.leadStatus === leadStatus);
  }
  res.status(200).json({ data: result, count: result.length });
});

app.get('/api/contacts/:id', requireAuth, (req, res) => {
  const contact = contacts.find((c) => c.id === Number(req.params.id));
  if (!contact) return res.status(404).json({ error: 'Contact not found' });
  res.status(200).json({ data: contact });
});

app.post('/api/contacts', requireAuth, (req, res) => {
  const body = req.body;
  if (!body.name || !body.phone) {
    return res.status(400).json({ error: 'name and phone are required' });
  }
  const contact = {
    id: nextId.contact++,
    name: body.name,
    email: body.email || null,
    phone: body.phone,
    company: body.company || null,
    leadStatus: body.leadStatus || 'NEW',
    isDuplicate: body.isDuplicate || false,
    createdAt: new Date().toISOString(),
  };
  contacts.push(contact);
  res.status(201).json({ data: contact });
});

app.put('/api/contacts/:id', requireAuth, (req, res) => {
  const idx = contacts.findIndex((c) => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Contact not found' });
  contacts[idx] = { ...contacts[idx], ...req.body, id: contacts[idx].id };
  res.status(200).json({ data: contacts[idx] });
});

app.delete('/api/contacts/:id', requireAuth, (req, res) => {
  const idx = contacts.findIndex((c) => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Contact not found' });
  contacts.splice(idx, 1);
  res.status(204).send();
});

// ---- Actions (planned follow-ups) ----
app.post('/api/actions', requireAuth, (req, res) => {
  const body = req.body;
  if (!body.contactId || !body.type) {
    return res.status(400).json({ error: 'contactId and type are required' });
  }
  const action = {
    id: nextId.action++,
    contactId: body.contactId,
    type: body.type, // CALL, EMAIL, MEETING, etc.
    status: body.status || 'PLANNED',
    dueDate: body.dueDate || null,
    notes: body.notes || '',
    createdAt: new Date().toISOString(),
  };
  actions.push(action);
  res.status(201).json({ data: action });
});

app.patch('/api/actions/:id/status', requireAuth, (req, res) => {
  const action = actions.find((a) => a.id === Number(req.params.id));
  if (!action) return res.status(404).json({ error: 'Action not found' });
  const { status } = req.body;
  if (!['PLANNED', 'COMPLETED', 'MISSED', 'CANCELLED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }
  action.status = status;
  res.status(200).json({ data: action });
});

// ---- Interactions (customer interaction history) ----
app.post('/api/interactions', requireAuth, (req, res) => {
  const body = req.body;
  if (!body.contactId || !body.summary) {
    return res.status(400).json({ error: 'contactId and summary are required' });
  }
  const interaction = {
    id: nextId.interaction++,
    contactId: body.contactId,
    summary: body.summary,
    type: body.type || 'CATCHUP',
    occurredAt: body.occurredAt || new Date().toISOString(),
  };
  interactions.push(interaction);
  res.status(201).json({ data: interaction });
});

app.get('/api/interactions/:contactId', requireAuth, (req, res) => {
  const result = interactions.filter((i) => i.contactId === Number(req.params.contactId));
  res.status(200).json({ data: result, count: result.length });
});

// ---- Test-only utility route: full reset between test runs ----
app.post('/api/__test__/reset', (req, res) => {
  contacts = [];
  actions = [];
  interactions = [];
  nextId = { contact: 1, action: 1, interaction: 1 };
  res.status(200).json({ message: 'Mock data store reset' });
});

// ---- Minimal HTML UI (stands in for the real Angular/Ionic app) ----
// Just enough markup with stable data-testid hooks so Page Objects have
// real selectors to interact with - this is what UI tests run against.
app.get('/login', (req, res) => {
  res.send(`
    <html><body>
      <h1>Platione Sales Assist</h1>
      <form id="loginForm">
        <input data-testid="username-input" name="username" />
        <input data-testid="password-input" name="password" type="password" />
        <button data-testid="login-button" type="submit">Login</button>
      </form>
      <p data-testid="login-error" style="display:none;color:red;">Invalid credentials</p>
      <script>
        document.getElementById('loginForm').addEventListener('submit', function (e) {
          e.preventDefault();
          const u = document.querySelector('[data-testid=username-input]').value;
          const p = document.querySelector('[data-testid=password-input]').value;
          if (u === 'qa.engineer@platione.com' && p === 'Test@1234') {
            window.location.href = '/dashboard';
          } else {
            document.querySelector('[data-testid=login-error]').style.display = 'block';
          }
        });
      </script>
    </body></html>
  `);
});

app.get('/dashboard', (req, res) => {
  res.send(`
    <html><body>
      <h1 data-testid="dashboard-heading">Dashboard</h1>
      <nav>
        <a data-testid="nav-contacts" href="/contacts">Contacts</a>
      </nav>
    </body></html>
  `);
});

app.get('/contacts', (req, res) => {
  const rows = contacts
    .map((c) => `<tr data-testid="contact-row" data-id="${c.id}"><td>${c.name}</td><td>${c.leadStatus}</td></tr>`)
    .join('');
  res.send(`
    <html><body>
      <h1 data-testid="contacts-heading">Contacts</h1>
      <button data-testid="add-contact-button">Add Contact</button>
      <div id="addContactForm" style="display:none;">
        <input data-testid="contact-name-input" />
        <input data-testid="contact-phone-input" />
        <button data-testid="save-contact-button">Save</button>
      </div>
      <table><tbody data-testid="contacts-table-body">${rows}</tbody></table>
      <script>
        document.querySelector('[data-testid=add-contact-button]').addEventListener('click', function () {
          document.getElementById('addContactForm').style.display = 'block';
        });
      </script>
    </body></html>
  `);
});

const PORT = process.env.MOCK_SERVER_PORT || 4000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[mock-server] Platione mock API + UI running at http://localhost:${PORT}`);
  });
}

module.exports = app;
