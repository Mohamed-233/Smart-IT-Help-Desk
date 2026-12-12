/* DEMO DATA ONLY. Used while CONFIG.USE_MOCK is true.
   Delete this block once the Flask backend is connected. */
window.MockData = (() => {
  const t = (id, title, category, department, status, priority, createdAt, description, history) =>
    ({ id, title, category, department, status, priority, createdAt, description, history, solution: null });

  const tickets = [
    t('TK-1048', 'Eduroam keeps disconnecting in the library', 'Network', 'Network Support', 'Open', 'High', '2026-12-09T10:20:00',
      'The Wi-Fi drops every few minutes on the second floor of the library.',
      [{ at: '2026-12-09T10:20:00', text: 'Ticket submitted' }, { at: '2026-12-09T10:21:00', text: 'Assigned to Network Support' }]),
    t('TK-1045', 'MATLAB license activation fails', 'Software', 'Software Support', 'In Progress', 'Medium', '2026-12-06T14:05:00',
      'Activation stops with a license error after I sign in.',
      [{ at: '2026-12-06T14:05:00', text: 'Ticket submitted' }, { at: '2026-12-07T09:30:00', text: 'Waiting for your license screenshot' }]),
    t('TK-1039', 'Cannot reset my university password', 'Account', 'Account Support', 'Resolved', 'High', '2026-11-30T08:45:00',
      'The reset email never arrives.',
      [{ at: '2026-11-30T08:45:00', text: 'Ticket submitted' }, { at: '2026-11-30T11:10:00', text: 'Recovery email updated' }, { at: '2026-11-30T11:30:00', text: 'Marked as resolved' }]),
    t('TK-1031', 'Laptop battery drains within an hour', 'Hardware', 'Hardware Support', 'Open', 'Medium', '2026-11-24T12:00:00',
      'The battery goes from full to empty during one lecture.',
      [{ at: '2026-11-24T12:00:00', text: 'Ticket submitted' }, { at: '2026-11-25T10:00:00', text: 'Diagnostics appointment requested' }]),
    t('TK-1022', 'Course page missing from the student portal', 'University Platform', 'University Platform Support', 'Resolved', 'Low', '2026-11-15T16:40:00',
      'My Database Systems course does not appear in the portal.',
      [{ at: '2026-11-15T16:40:00', text: 'Ticket submitted' }, { at: '2026-11-16T09:15:00', text: 'Enrolment synced' }]),
  ];

  const a = (category, title, summary, steps) => ({ category, title, summary, steps });
  const articles = [
    a('Network', 'Reconnect to the campus Wi-Fi', 'For dropped or refused connections.', ['Forget the university network on your device.', 'Restart Wi-Fi, then select the network again.', 'Sign in with your full university email.', 'If it still fails, note the building and floor and open a ticket.']),
    a('Network', 'Connected but no internet', 'The Wi-Fi icon shows a connection, but pages do not load.', ['Open any page and look for a campus sign-in screen.', 'Turn off any VPN or proxy.', 'Restart the device and try a second website.']),
    a('Hardware', 'Laptop will not turn on', 'Rule out power before booking a repair.', ['Charge for 15 minutes with the original charger.', 'Disconnect all USB devices.', 'Hold the power button for 15 seconds, then press it once.']),
    a('Hardware', 'External display shows nothing', 'For projectors and monitors.', ['Reseat the cable at both ends.', 'Press the display-switch shortcut (Windows key + P on Windows).', 'Try another cable or port.']),
    a('Software', 'An application will not install', 'Common causes of failed installations.', ['Check free disk space.', 'Confirm the installer matches your operating system.', 'Install pending system updates and restart.', 'Copy the exact error message into your ticket.']),
    a('Account', 'Reset your university password', 'When you cannot sign in.', ['Use the "Forgot password" link on the sign-in page.', 'Check spam for the recovery email.', 'If no email arrives, ask Account Support to verify your recovery address.']),
    a('Network', 'Slow connection on campus', 'Pages load, but very slowly.', ['Move closer to an access point.', 'Pause large downloads and cloud sync.', 'Compare with another device in the same place.', 'Report the building, room and time in a ticket.']),
    a('Hardware', 'Keyboard or mouse not responding', 'Keys or clicks do nothing.', ['Reconnect the device or replace its battery.', 'Try another USB port.', 'Restart the computer.', 'Test the device on another computer.']),
    a('Software', 'An application keeps crashing', 'It closes unexpectedly.', ['Save your work and restart the application.', 'Install available updates.', 'Restart the computer.', 'Note what you were doing when it closed and include it in a ticket.']),
    a('Account', 'Your account is locked', 'After several failed sign-ins.', ['Wait a few minutes before trying again.', 'Check Caps Lock and the keyboard language.', 'Update the saved password on your phone and laptop.', 'Ask Account Support to unlock it.']),
    a('University Platform', 'Cannot upload an assignment', 'The upload fails or never finishes.', ['Check the allowed file type and size.', 'Rename the file using letters and numbers only.', 'Try another browser.', 'Contact your instructor before the deadline and open a ticket with a screenshot.']),
    a('University Platform', 'Grades are not visible', 'A course shows no grade.', ['Sign out and sign in again.', 'Check that the instructor has published grades.', 'Open a ticket with the course code.']),
    a('University Platform', 'A course is missing from the portal', 'After registration or a section change.', ['Sign out and sign in again.', 'Check that registration shows the course as confirmed.', 'Open a ticket with the course code.']),
  ];

  /* A FIXED example shown after submitting in demo mode. It does not depend on the
     student's input: classification belongs to the ontology and HermiT, never to JS. */
  const sampleReasoning = {
    category: 'Network',
    department: 'Network Support',
    solution: { summary: 'Reconnect to the campus network from a clean profile.', steps: articles[0].steps },
  };

  return { tickets, articles, sampleReasoning };
})();

/* Service layer: the only part that talks to the backend.
   GET /api/tickets -> {tickets}   GET /api/articles -> {articles}
   POST /api/tickets {title,description,issueType,details,priority} -> {ticket, reasoning:{category,department,solution}|null}
   PATCH /api/tickets/<id> {status} -> {ticket}
   POST /api/tickets/<id>/comments {text} -> {ticket}
   To connect Flask: set USE_MOCK to false. */
const CONFIG = { USE_MOCK: false, API_BASE: '/api', TIMEOUT_MS: 130000 };

const Api = (() => {
  async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.TIMEOUT_MS);
    try {
      const res = await fetch(CONFIG.API_BASE + path, {
        headers: { 'Content-Type': 'application/json' }, signal: controller.signal, ...options,
      });
      if (res.status === 401) window.dispatchEvent(new Event('auth-required'));
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.slice(0, 220) || `The server answered with error ${res.status}.`);
      }
      return await res.json();
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('The server took too long to answer.');
      if (err instanceof TypeError) throw new Error('Cannot reach the server.');
      throw err;
    } finally { clearTimeout(timer); }
  }

  // The server uses numeric ids and ontology names; this translates them for display only.
  const CATEGORY_NAMES = { NetworkTicket: 'Network', HardwareTicket: 'Hardware', SoftwareTicket: 'Software', AccountTicket: 'Account', PlatformTicket: 'University Platform' };
  const TEAM_NAMES = { NetworkTeam: 'Network Support', HardwareTeam: 'Hardware Support', SoftwareTeam: 'Software Support', AccountSupportTeam: 'Account Support', PlatformSupportTeam: 'University Platform Support' };
  const named = (map, value) => map[value] || value || null;
  const fromServer = (t) => ({
    ...t,
    id: `TK-${t.id}`,
    category: named(CATEGORY_NAMES, t.category),
    department: named(TEAM_NAMES, t.department),
    solution: t.reasoning?.solution || null,
    history: t.history || [{ at: t.createdAt, text: 'Ticket submitted' }],
  });
  const ticketPath = (id) => `/tickets/${String(id).replace(/\D/g, '')}`;
  const live = {
    listTickets: async () => (await request('/tickets')).tickets.map(fromServer),
    // built-in guides fill in while the backend has no articles of its own
    listArticles: async () => {
      const { articles } = await request('/articles');
      return articles.length ? articles : window.MockData.articles;
    },
    createTicket: async (data) => {
      const res = await request('/tickets', { method: 'POST', body: JSON.stringify(data) });
      const ticket = { ...fromServer(res.ticket), warning: res.warning || null };
      return { ticket, reasoning: res.reasoning && { category: ticket.category, department: ticket.department, solution: res.reasoning.solution } };
    },
    updateStatus: async (id, status) =>
      fromServer((await request(ticketPath(id), { method: 'PATCH', body: JSON.stringify({ status }) })).ticket),
    me: async () => (await request('/me')).user,
    login: async (data) => (await request('/login', { method: 'POST', body: JSON.stringify(data) })).user,
    register: async (data) => (await request('/register', { method: 'POST', body: JSON.stringify(data) })).user,
    logout: () => request('/logout', { method: 'POST' }),
    deleteTicket: (id) => request(ticketPath(id), { method: 'DELETE' }),
    clearTickets: async (statuses) => (await request('/tickets/clear', { method: 'POST', body: JSON.stringify({ statuses }) })).deleted,
    classify: async (id) => fromServer((await request(`${ticketPath(id)}/classify`, { method: 'POST' })).ticket),
    addComment: async (id, text) =>
      fromServer((await request(`${ticketPath(id)}/comments`, { method: 'POST', body: JSON.stringify({ text }) })).ticket),
  };

  /* ---------- demo implementation (browser storage, no reasoning) ---------- */
  const KEY = 'helpdesk.demo.tickets';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let memory = null;
  const load = () => {
    if (memory) return memory;
    try { memory = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage unavailable */ }
    memory = memory || structuredClone(window.MockData.tickets);
    return memory;
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* ignore */ } };

  const mock = {
    async me() { return { id: 0, name: 'Student', email: 'student@university.edu', role: 'admin' }; },
    async logout() {},
    async deleteTicket(id) { const list = load(); list.splice(list.findIndex((t) => t.id === id), 1); save(); return { deleted: 1 }; },
    async clearTickets(statuses) { const list = load(); const keep = list.filter((t) => !statuses.includes(t.status)); const n = list.length - keep.length; list.splice(0, list.length, ...keep); save(); return n; },
    async addComment(id, text) {
      await wait(250);
      const ticket = load().find((t) => t.id === id);
      if (!ticket) throw new Error('Ticket not found.');
      ticket.history.push({ at: new Date().toISOString(), text: `Student: ${text}` });
      save();
      return structuredClone(ticket);
    },
    reset() { memory = null; try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
    async listTickets() { await wait(550); return structuredClone(load()); },
    async listArticles() { await wait(300); return window.MockData.articles; },
    async createTicket(data) {
      await wait(900);
      const list = load();
      const next = Math.max(1048, ...list.map((t) => Number(t.id.split('-')[1]) || 0)) + 1;
      const now = new Date().toISOString();
      const ticket = { ...data, id: `TK-${next}`, category: null, department: null, status: 'In Progress',
        createdAt: now, solution: null, history: [{ at: now, text: 'Ticket submitted (demo, not sent to the reasoner)' }] };
      list.unshift(ticket); save();
      return { ticket: structuredClone(ticket), reasoning: window.MockData.sampleReasoning, isSample: true };
    },
    async updateStatus(id, status) {
      await wait(350);
      const ticket = load().find((t) => t.id === id);
      if (!ticket) throw new Error('Ticket not found.');
      ticket.status = status;
      ticket.history.push({ at: new Date().toISOString(), text: `Marked as ${status.toLowerCase()}` });
      save();
      return structuredClone(ticket);
    },
  };

  return CONFIG.USE_MOCK ? mock : live;
})();

/* UI only: renders what the API returns. No classification happens here. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const CATEGORIES = ['Network', 'Hardware', 'Software', 'Account', 'University Platform'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const ISSUE_TYPES = ['Wi-Fi or internet', 'Laptop or hardware', 'Software or installation', 'Account or password', 'University platform or portal'];
const TITLES = { dashboard: 'Dashboard', create: 'Create Ticket', tickets: 'My Tickets', knowledge: 'Knowledge Base', settings: 'Settings' };

/* ---------- illustrations (inline SVG, drawn for this site, no image files) ---------- */
const SCENES = {
  support: `<rect class="screen" x="62" y="30" width="116" height="76" rx="8"/><path class="base" d="M44 112h152l-8 9H52z"/>
    <path class="soft" d="M76 48h52M76 60h70M76 72h40"/>
    <g class="float"><rect class="accent" x="146" y="14" width="62" height="40" rx="12"/><path class="accent" d="M158 52v12l13-12z"/><path class="white" d="M164 34l9 9 17-18"/></g>
    <g class="float late"><circle class="mint" cx="52" cy="46" r="17"/><path class="dark" d="M52 38v9l6 4"/></g>`,
  wifi: `<rect class="screen" x="70" y="86" width="100" height="30" rx="9"/><path class="line" d="M86 86V58M154 86V58"/>
    <circle class="mint" cx="86" cy="101" r="3.5"/><circle class="mint" cx="98" cy="101" r="3.5"/><path class="soft" d="M122 101h34"/>
    <g class="float"><path class="wave" d="M92 52a40 40 0 0 1 56 0"/><path class="wave" d="M103 64a24 24 0 0 1 34 0"/><circle class="accent" cx="120" cy="75" r="6"/></g>`,
  laptop: `<rect class="screen" x="66" y="34" width="108" height="72" rx="8"/><path class="base" d="M48 112h144l-8 9H56z"/>
    <rect class="line" x="92" y="58" width="50" height="24" rx="5"/><path class="line" d="M147 65v10"/><rect class="mint" x="97" y="63" width="13" height="14" rx="2"/>
    <g class="float"><circle class="accent" cx="178" cy="40" r="20"/><path class="white" d="M172 48l11-11a7 7 0 0 0-1-10l-4 5-5-5 4-4"/></g>`,
  app: `<rect class="screen" x="56" y="28" width="128" height="90" rx="10"/><path class="soft" d="M56 48h128"/>
    <circle class="mint" cx="68" cy="38" r="3"/><circle class="accent" cx="79" cy="38" r="3"/>
    <path class="wave" d="M90 68l-14 14 14 14M126 68l14 14-14 14M114 64l-12 36"/>
    <g class="float"><circle class="accent" cx="182" cy="104" r="20"/><path class="white" d="M182 93v20m-8-8l8 8 8-8"/></g>`,
  key: `<path class="screen" d="M120 20l48 18v32c0 28-20 44-48 56-28-12-48-28-48-56V38z"/>
    <rect class="accent" x="100" y="66" width="40" height="32" rx="7"/><path class="line" d="M108 66v-9a12 12 0 0 1 24 0v9"/><path class="white" d="M120 78v9"/>
    <g class="float"><circle class="mint" cx="176" cy="44" r="12"/><path class="line" d="M176 56v34m0-12h10m-10 12h8"/></g>`,
  portal: `<rect class="screen" x="54" y="44" width="132" height="76" rx="10"/><path class="soft" d="M70 66h44M70 80h100M70 94h76"/>
    <g class="float"><path class="accent" d="M120 12l50 20-50 20-50-20z"/><path class="line" d="M92 42v18c14 12 42 12 56 0V42M170 32v24"/><circle class="mint" cx="170" cy="60" r="5"/></g>`,
};
const art = (name) => `<svg class="art" viewBox="0 0 240 140" aria-hidden="true">
  <ellipse class="glowspot" cx="120" cy="72" rx="116" ry="68"/><ellipse class="floor" cx="120" cy="126" rx="84" ry="7"/>
  <circle class="speck" cx="30" cy="96" r="3"/><circle class="speck" cx="212" cy="76" r="2.5"/><circle class="speck" cx="42" cy="24" r="2"/>${SCENES[name]}</svg>`;
const CATEGORY_ART = { Network: 'wifi', Hardware: 'laptop', Software: 'app', Account: 'key', 'University Platform': 'portal' };

/* ---------- preferences ---------- */
const DEFAULTS = { name: 'Student', email: 'student@university.edu', studentId: '', faculty: 'Computer Science',
  compact: false, motion: '', toasts: true, collapsed: false };
const prefs = { ...DEFAULTS };
try { Object.assign(prefs, JSON.parse(localStorage.getItem('helpdesk.prefs'))); } catch { /* ignore */ }

function savePrefs() {
  try { localStorage.setItem('helpdesk.prefs', JSON.stringify(prefs)); } catch { /* ignore */ }
  applyPrefs();
}
function applyPrefs() {
  document.body.classList.toggle('compact', prefs.compact);
  document.body.classList.toggle('collapsed', prefs.collapsed);
  $('#collapseBtn').setAttribute('aria-pressed', prefs.collapsed);
  const initials = prefs.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'S';
  $$('[data-initials]').forEach((el) => { el.textContent = initials; });
  $$('[data-name]').forEach((el) => { el.textContent = prefs.name; });
  $$('[data-faculty]').forEach((el) => { el.textContent = isAdmin() && !CONFIG.USE_MOCK ? 'Support staff' : prefs.faculty; });
}

/* ---------- data ---------- */
let tickets = null, articles = null;
async function loadData(force) {
  if (!force && tickets && articles) return;
  [tickets, articles] = await Promise.all([Api.listTickets(), Api.listArticles()]);
  renderNotifications();
}

/* ---------- components ---------- */
function toast(message, type = 'success') {
  if (type === 'success' && !prefs.toasts) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : 'check')}<span>${esc(message)}</span>
    <button type="button" aria-label="Dismiss">${icon('x')}</button>`;
  const close = () => { el.classList.add('leaving'); setTimeout(() => el.remove(), 250); };
  $('button', el).onclick = close;
  $('#toasts').append(el);
  setTimeout(close, type === 'error' ? 7000 : 4000);
}

const badge = (status) => `<span class="badge ${esc(status).toLowerCase().replace(/ /g, '-')}">${esc(status)}</span>`;
let me = null;
const isAdmin = () => me?.role === 'admin';
const unassigned = '<span class="muted">Awaiting analysis</span>';

function ticketTable(list) {
  if (!list.length) return `<div class="empty">${icon('inbox')}<h3>No tickets match</h3><p>Change the search or filters, or create a new ticket.</p><a class="btn" href="#/create">Create New Ticket</a></div>`;
  return `<table class="tickets"><thead><tr><th>Ticket ID</th><th>Issue</th><th>Category</th><th>Assigned department</th><th>Priority</th><th>Status</th><th>Date</th></tr></thead><tbody>
    ${list.map((t) => `<tr data-ticket="${esc(t.id)}">
      <td data-label="Ticket ID" class="id">${esc(t.id)}</td>
      <td class="title"><button type="button" class="linklike">${esc(t.title)}</button></td>
      <td data-label="Category">${t.category ? esc(t.category) : unassigned}</td>
      <td data-label="Department">${t.department ? esc(t.department) : unassigned}</td>
      <td data-label="Priority"><span class="prio ${esc(t.priority).toLowerCase()}">${esc(t.priority)}</span></td>
      <td data-label="Status">${badge(t.status)}</td>
      <td data-label="Date" class="date">${fmtDate(t.createdAt)}</td></tr>`).join('')}
  </tbody></table>`;
}

/* The signature element: the route a report takes through the knowledge system. */
function inferencePath(values = {}, state = 'idle') {
  const nodes = [['Your report', values.report || 'What went wrong'], ['Issue category', values.category || 'Inferred'],
    ['Department', values.department || 'Who handles it'], ['Solution', values.solution || 'What to try']];
  return `<ol class="path ${state}" aria-label="How a report is routed">
    ${nodes.map(([label, value], i) => `<li style="--i:${i}"><span class="node"></span><strong>${label}</strong><span>${esc(value)}</span></li>`).join('')}</ol>`;
}

const solutionHtml = (s) => !s ? '' : typeof s === 'string' ? `<p>${esc(s)}</p>` :
  `<p>${esc(s.summary)}</p>${s.steps?.length ? `<ol class="steps">${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}`;

function openTicket(id) {
  const t = tickets.find((x) => x.id === id);
  if (!t) return;
  const d = $('#drawer');
  d.innerHTML = `<div class="drawer-head"><span class="muted">${esc(t.id)}</span><button class="icon-btn" data-close type="button" aria-label="Close">${icon('x')}</button></div>
    <h2 id="drawerTitle">${esc(t.title)}</h2>
    <p>${badge(t.status)} <button type="button" class="chip" data-copy="${esc(t.id)}">Copy ticket ID</button></p>
    ${isAdmin() ? `<form class="status-form" data-id="${esc(t.id)}"><label>Change status<select name="status">${STATUSES.map((st) => `<option ${st === t.status ? 'selected' : ''}>${st}</option>`).join('')}</select></label><button class="btn" type="submit">Update status</button></form>` : ''}
    ${progress(t)}
    <p class="muted">${esc(t.description)}</p>
    <dl class="facts"><div><dt>Category</dt><dd>${t.category ? esc(t.category) : unassigned}</dd></div>
      <div><dt>Department</dt><dd>${t.department ? esc(t.department) : unassigned}</dd></div>
      ${isAdmin() && t.owner ? `<div><dt>Submitted by</dt><dd>${esc(t.owner)}</dd></div>` : ''}<div><dt>Priority</dt><dd>${esc(t.priority)}</dd></div><div><dt>Submitted</dt><dd>${fmtDate(t.createdAt)}</dd></div></dl>
    ${t.solution ? `<h3>Suggested solution</h3>${solutionHtml(t.solution)}` : ''}
    ${!t.category && !CONFIG.USE_MOCK && t.issueType ? `<button class="btn ghost" type="button" data-classify="${esc(t.id)}">Classify with the reasoner</button>` : ''}
    <h3>History</h3>
    <ol class="history">${(t.history || []).map((h) => `<li><span>${esc(h.text)}</span><time>${fmtTime(h.at)}</time></li>`).join('')}</ol>
    <form class="comment" data-id="${esc(t.id)}"><input name="text" maxlength="300" aria-label="Add a comment" placeholder="${isAdmin() ? 'Reply to the student' : 'Add a comment or more details'}" required><button class="btn" type="submit">Send</button></form>
    <button class="btn ghost danger" type="button" data-delete="${esc(t.id)}">${icon('x')}Delete ticket</button>`;
  if (!d.open) d.showModal();
}

async function resolveTicket(button) {
  button.disabled = true;
  try {
    const updated = await Api.updateStatus(button.dataset.resolve, 'Resolved');
    tickets = tickets.map((t) => (t.id === updated.id ? updated : t));
    toast(`${updated.id} marked as resolved`);
    renderNotifications();
    const reopen = $('#drawer').open;
    if (currentRoute !== 'create') await render();
    if (reopen) openTicket(updated.id);
    if (currentRoute !== 'create') return;
    button.innerHTML = `${icon('check')}Resolved`; $('#resultStatus').innerHTML = badge('Resolved');
  } catch (err) { button.disabled = false; toast(err.message, 'error'); }
}

/* ---------- views ---------- */
const skeleton = () => `<div aria-busy="true" aria-label="Loading"><div class="sk sk-hero"></div><div class="stats">${'<div class="sk sk-card"></div>'.repeat(4)}</div><div class="sk sk-table"></div></div>`;

const views = {
  dashboard(el) {
    const count = (s) => tickets.filter((t) => t.status === s).length;
    const stats = [['Total Tickets', tickets.length, 'Everything you have submitted', 'ticket', ''],
      ['Open Tickets', count('Open'), 'Being worked on', 'inbox', 'blue'],
      ['Resolved Tickets', count('Resolved'), 'Fixed and closed', 'check', 'green'],
      ['In Progress Tickets', count('In Progress'), 'Waiting for the next step', 'clock', '']];
    const quick = [['Internet Issues', 'Wi-Fi, VPN, slow connection', 'wifi', 0], ['Hardware Problems', 'Laptop, screen, peripherals', 'laptop', 1],
      ['Software Issues', 'Installation and app errors', 'app', 2], ['Account Problems', 'Password and sign-in', 'key', 3]];
    el.innerHTML = `
      ${assistantStage(count('Open'), count('Resolved'))}
      <section class="route">${inferencePath()}</section>
      <section class="stats" aria-label="Ticket statistics">${stats.map(([label, n, desc, ic, tone]) => `
        <article class="card stat ${tone}"><div><h2>${label}</h2>${icon(ic)}</div><strong data-count="${n}">0</strong><p>${desc}</p></article>`).join('')}</section>
      <section class="panel"><div class="panel-head"><h2>Recent tickets</h2><a href="#/tickets">View all tickets</a></div>${ticketTable(tickets.slice(0, 5))}</section>
      <section><div class="panel-head"><h2>Quick actions</h2></div><div class="quick">${quick.map(([title, desc, ic, type]) => `
        <a class="card" href="#/create?type=${type}"><div class="thumb">${art(ic)}</div><span><strong>${title}</strong><small>${desc}</small></span></a>`).join('')}</div></section>`;
    $$('[data-count]', el).forEach(countUp);
    startAssistant(el);
  },

  create(el, params) {
    const preset = ISSUE_TYPES[params.get('type')] || '';
    el.innerHTML = `
      <div class="create">
        <header class="intro with-art"><div><h1>Tell us what went wrong</h1><p class="muted">The knowledge system works out the category and the department, so you do not have to.</p></div>${art('support')}</header>
        <form class="panel form" id="ticketForm" novalidate>
          <label>Ticket title<input name="title" maxlength="100" required placeholder="For example: Wi-Fi drops in the library"></label>
          <label>Issue description<textarea name="description" rows="5" maxlength="1000" required placeholder="What happened, when it started, and any error message you saw"></textarea><small class="counter" aria-live="off">0 / 1000</small></label>
          <div class="row">
            <label>Issue type<select name="issueType"><option value="">Not sure</option>${ISSUE_TYPES.map((t) => `<option ${t === preset ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label>Device or location <span class="muted">(optional)</span><input name="details" maxlength="120" placeholder="Windows laptop, Building B"></label>
          </div>
          <fieldset><legend>Priority</legend><div class="segmented">${['Low', 'Medium', 'High', 'Critical'].map((p) => `<label class="${p.toLowerCase()}"><input type="radio" name="priority" value="${p}" ${p === 'Medium' ? 'checked' : ''}><span>${p}</span></label>`).join('')}</div></fieldset>
          <div class="form-foot"><button class="btn" type="submit">Submit Ticket</button></div>
        </form>
        <div id="stage" aria-live="polite"></div>
        <aside class="panel tips" id="tips"><h2>Report strength</h2><div class="strength"><span></span></div><ul>
          <li data-check="title">A short, clear title</li><li data-check="description">At least 15 characters of description</li>
          <li data-check="issueType">An issue type (optional)</li><li data-check="details">Your device or location (optional)</li></ul></aside>
      </div>`;
    const form = $('#ticketForm', el);
    form.description.oninput = () => { $('.counter', form).textContent = `${form.description.value.length} / 1000`; };
    form.oninput = (e) => { e.target.removeAttribute('aria-invalid'); $('.field-error', e.target.parentElement)?.remove(); };
    form.onsubmit = submitTicket;
    const rate = () => {
      const min = { title: 3, description: 15, issueType: 1, details: 2 };
      let done = 0;
      $$('[data-check]', el).forEach((li) => { const ok = form.elements[li.dataset.check].value.trim().length >= min[li.dataset.check]; li.classList.toggle('ok', ok); done += ok; });
      $('.strength span', el).style.transform = `scaleX(${done / 4})`;
    };
    form.addEventListener('input', rate); rate();
  },

  tickets(el, params) {
    el.innerHTML = `<header class="intro split"><div><h1>Your tickets</h1><p class="muted">Follow every request from submission to solution.</p></div>
        <span class="actions"><button class="btn ghost" type="button" id="clean">${icon('x')}Delete resolved and closed</button><button class="btn ghost" type="button" id="export">${icon('inbox')}Export CSV</button></span></header>
      <div class="tabs" role="group" aria-label="Quick status filter">${['', ...STATUSES].map((st) => `<button type="button" class="tab" data-status="${st}"><b>${tickets.filter((t) => !st || t.status === st).length}</b>${st || 'All tickets'}</button>`).join('')}</div>
      <section class="panel">
      <div class="filters">
        <label>Search<input type="search" id="fq" placeholder="ID, title or description" value="${esc(params.get('q') || '')}"></label>
        <label>Status<select id="fs"><option value="">All statuses</option>${STATUSES.map((s) => `<option>${s}</option>`).join('')}</select></label>
        <label>Category<select id="fc"><option value="">All categories</option>${CATEGORIES.map((s) => `<option>${s}</option>`).join('')}</select></label>
        <label>Sort by<select id="fo"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="prio">Priority</option></select></label>
      </div><p class="muted count" id="fn" aria-live="polite"></p><div id="list"></div></section>`;
    let shown = [];
    const draw = () => {
      const q = $('#fq').value.trim().toLowerCase(), s = $('#fs').value, c = $('#fc').value;
      const list = tickets.filter((t) => (!s || t.status === s) && (!c || t.category === c) &&
        `${t.id} ${t.title} ${t.description}`.toLowerCase().includes(q));
      const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 }, order = $('#fo').value;
      list.sort((a, b) => order === 'prio' ? rank[a.priority] - rank[b.priority] : (order === 'old' ? 1 : -1) * (new Date(a.createdAt) - new Date(b.createdAt)));
      shown = list;
      $$('.tab', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.status === s));
      $('#fn').textContent = `${list.length} of ${tickets.length} tickets`;
      $('#list').innerHTML = ticketTable(list);
    };
    $$('.filters input, .filters select', el).forEach((i) => { i.oninput = draw; });
    $$('.tab', el).forEach((b) => { b.onclick = () => { $('#fs').value = b.dataset.status; draw(); }; });
    $('#export').onclick = () => exportCsv(shown);
    $('#clean').onclick = async () => {
      const done = tickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length;
      if (!done) { toast('No resolved or closed tickets to delete.', 'error'); return; }
      if (!confirm(`Delete ${done} resolved and closed ticket${done > 1 ? 's' : ''}? This cannot be undone.`)) return;
      try { const n = await Api.clearTickets(['Resolved', 'Closed']); await loadData(true); render(); toast(`${n} ticket${n === 1 ? '' : 's'} deleted`); }
      catch (err) { toast(err.message, 'error'); }
    };
    draw();
    if (params.get('open')) openTicket(params.get('open'));
  },

  knowledge(el, params) {
    el.innerHTML = `<header class="intro"><h1>Find a fix yourself</h1><p class="muted">Short troubleshooting guides for the most common problems.</p></header>
      <input class="kb-search" type="search" id="kq" placeholder="Search articles" aria-label="Search articles" value="${esc(params.get('q') || '')}">
      <div class="chips" role="group" aria-label="Filter by category">${['All', ...CATEGORIES].map((c, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-cat="${c}">${c} <small>${c === 'All' ? articles.length : articles.filter((a) => a.category === c).length}</small></button>`).join('')}</div>
      <div class="articles" id="articles"></div>`;
    let cat = 'All';
    const draw = () => {
      const q = $('#kq').value.trim().toLowerCase();
      const list = articles.filter((a) => (cat === 'All' || a.category === cat) && `${a.title} ${a.summary} ${a.steps.join(' ')}`.toLowerCase().includes(q));
      $('#articles').innerHTML = list.length ? list.map((a) => `<details class="card" ${params.get('open') === a.title ? 'open' : ''}>
        <summary><i class="thumb">${art(CATEGORY_ART[a.category])}</i><span><small>${esc(a.category)}</small><strong>${esc(a.title)}</strong><span class="muted">${esc(a.summary)}</span></span>${icon('chevron')}</summary>
        <ol class="steps">${a.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <div class="helpful"><span class="muted">${a.steps.length} steps. Did this solve it?</span><button type="button" class="chip" data-helped>Yes</button><a class="chip" href="#/create">No, open a ticket</a></div></details>`).join('')
        : `<div class="empty">${icon('book')}<h3>No article found</h3><p>Send the problem to support instead.</p><a class="btn" href="#/create">Create New Ticket</a></div>`;
    };
    $('#kq').oninput = draw;
    $$('.chip', el).forEach((b) => { b.onclick = () => { cat = b.dataset.cat; $$('.chip', el).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; });
    draw();
  },

  settings(el) {
    const field = (label, name, type = 'text') => `<label>${label}<input type="${type}" name="${name}" value="${esc(prefs[name])}" ${name === 'name' ? 'required' : ''}></label>`;
    const toggle = (key, title, desc) => `<label class="toggle"><span><strong>${title}</strong><small class="muted">${desc}</small></span><input type="checkbox" role="switch" data-pref="${key}" ${prefs[key] ? 'checked' : ''}></label>`;
    el.innerHTML = `<div class="settings">
      <section class="panel who"><span class="avatar big" data-initials></span><div><h2 data-name></h2><p class="muted" data-faculty></p></div>
        <dl><div><dt>Tickets</dt><dd>${tickets.length}</dd></div><div><dt>Resolved</dt><dd>${tickets.filter((t) => t.status === 'Resolved').length}</dd></div></dl></section>
      <section class="panel"><h2>Student profile</h2><form class="form" id="profileForm">
        <div class="row">${field('Full name', 'name')}${field('University email', 'email', 'email')}</div>
        <div class="row">${field('Student ID', 'studentId')}${field('Faculty', 'faculty')}</div>
        <div class="form-foot"><button class="btn" type="submit">Save profile</button></div></form></section>
      ${me && !CONFIG.USE_MOCK ? `<section class="panel"><h2>Account</h2><p class="muted">${esc(me.email)} (${isAdmin() ? 'support staff' : 'student'})</p><button class="btn ghost" type="button" id="signout">Sign out</button></section>` : ''}
      <section class="panel"><h2>Interface preferences</h2>
        ${toggle('compact', 'Compact density', 'Fit more rows on the screen.')}
        ${toggle('toasts', 'Success notifications', 'Errors are always shown.')}</section>
      ${CONFIG.USE_MOCK ? '<section class="panel"><h2>Demo data</h2><p class="muted">Remove the tickets you created while testing and restore the samples.</p><button class="btn ghost" type="button" id="reset">Reset demo tickets</button></section>' : ''}</div>`;
    applyPrefs();
    $('#signout')?.addEventListener('click', async () => { await Api.logout(); location.reload(); });
    $('#reset')?.addEventListener('click', async () => { Api.reset(); await loadData(true); toast('Demo tickets restored'); render(); });
    $('#profileForm').onsubmit = (e) => {
      e.preventDefault();
      if (!e.target.reportValidity()) return;
      const data = Object.fromEntries(new FormData(e.target));
      data.name = data.name.trim() || DEFAULTS.name;
      Object.assign(prefs, data); savePrefs(); toast('Profile saved');
    };
    $$('[data-pref]', el).forEach((i) => { i.onchange = () => { prefs[i.dataset.pref] = i.checked; savePrefs(); toast('Preference saved'); }; });
  },
};

// Animations are always on. The helper stays so every animation has one place to be switched off.
function motionOff() { return false; }
function countUp(el) {
  const target = Number(el.dataset.count);
  if (motionOff()) { el.textContent = target; return; }
  const start = performance.now();
  const step = (now) => { const p = Math.min((now - start) / 700, 1); el.textContent = Math.round(target * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- ticket submission ---------- */
async function submitTicket(event) {
  event.preventDefault();
  const form = event.target;
  if (form.dataset.busy) return; // ignore repeated clicks while a ticket is being sent
  const data = Object.fromEntries(new FormData(form));
  let firstBad = null;
  for (const [name, message] of [['title', 'Add a short title for the problem.'], ['description', 'Describe the problem in at least 15 characters.']]) {
    const input = form.elements[name];
    $('.field-error', input.parentElement)?.remove();
    data[name] = data[name].trim();
    if (data[name].length >= (name === 'title' ? 3 : 15)) continue;
    input.setAttribute('aria-invalid', 'true');
    input.insertAdjacentHTML('afterend', `<small class="field-error">${message}</small>`);
    firstBad = firstBad || input;
  }
  if (firstBad) { firstBad.focus(); return; }
  form.dataset.busy = '1';

  const stage = $('#stage');
  const messages = ['Analyzing your request...', 'Consulting the university knowledge system...', 'Finding the appropriate support department...'];
  form.hidden = true;
  $('#tips').hidden = true;
  stage.innerHTML = `<div class="panel loading"><div class="orb" aria-hidden="true"><i></i><i></i>${icon('logo')}</div>
    <p id="loadMsg">${messages[0]}</p><div class="progress" aria-hidden="true"><span></span></div>${inferencePath({ report: data.title }, 'running')}</div>`;
  let i = 0;
  const timer = setInterval(() => { const el = $('#loadMsg'); if (el && i < messages.length - 1) el.textContent = messages[++i]; }, 1200);
  try {
    // keep the animation on screen long enough to be readable, even if the server is fast
    const [response] = await Promise.all([Api.createTicket(data), new Promise((r) => setTimeout(r, motionOff() ? 600 : 3600))]);
    if (tickets) tickets = [response.ticket, ...tickets.filter((t) => t.id !== response.ticket.id)];
    renderNotifications();
    toast(`${response.ticket.id} submitted`);
    if (stage.isConnected && !motionOff()) {
      $('.loading', stage).innerHTML = `<svg class="success-mark" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="m15 27 8 8 15-17"/></svg><p>Ticket ${esc(response.ticket.id)} submitted</p>`;
      await new Promise((r) => setTimeout(r, 1300));
    }
    if (stage.isConnected) showResult(stage, data, response);
  } catch (err) {
    stage.innerHTML = '';
    form.hidden = false;
    $('#tips').hidden = false;
    delete form.dataset.busy;
    toast(`Ticket not sent. ${err.message}`, 'error');
  } finally { clearInterval(timer); }
}

function showResult(stage, data, { ticket, reasoning, isSample }) {
  const foot = `<a class="btn ghost" href="#/tickets?open=${encodeURIComponent(ticket.id)}">View ticket</a>
    <button class="btn ghost" type="button" id="another">Create another ticket</button>`;
  stage.innerHTML = !reasoning
    ? `<section class="panel result"><h2>Ticket ${esc(ticket.id)} received</h2><p class="muted">The ticket is saved, but the reasoner could not classify it${ticket.warning ? `: ${esc(ticket.warning)}` : ''}. A support agent will review it.</p><div class="actions">${foot}</div></section>`
    : `<section class="panel result">
      ${isSample ? `<p class="sample">${icon('alert')}<span><strong>Sample result.</strong> The reasoner is not connected, so this fixed example does not reflect what you typed. Your ticket is saved as pending.</span></p>` : ''}
      <div class="result-head"><h2>Ticket ${esc(ticket.id)}</h2><span id="resultStatus">${badge(ticket.status)}</span></div>
      ${inferencePath({ report: data.title, category: reasoning.category, department: reasoning.department, solution: 'Shown below' }, 'done')}
      <div class="inferred"><div><span>Detected issue category</span><strong>${esc(reasoning.category)}</strong></div>
        <div><span>Assigned support department</span><strong>${esc(reasoning.department)}</strong></div></div>
      <div class="solution"><h3>Suggested solution</h3>${solutionHtml(reasoning.solution)}</div>
      <div class="actions">${isSample ? '' : `<button class="btn success" type="button" data-resolve="${esc(ticket.id)}">${icon('check')}This solved it</button>`}${foot}</div>
    </section>`;
  $('#another').onclick = () => render();
  stage.scrollIntoView({ behavior: motionOff() ? 'auto' : 'smooth', block: 'start' });
}

/* ---------- top bar ---------- */
function renderNotifications() {
  if (!tickets) return;
  const items = tickets.slice(0, 4);
  $('#notifications').innerHTML = `<h2>Latest updates</h2>${items.map((t) => {
    const last = t.history?.at(-1);
    return `<a href="#/tickets?open=${encodeURIComponent(t.id)}"><strong>${esc(t.id)}: ${esc(last?.text || t.status)}</strong><small>${esc(t.title)}</small></a>`;
  }).join('') || '<p class="muted">No updates yet.</p>'}`;
  $('#bellDot').hidden = !items.length || bellSeen;
}
let bellSeen = false;

function closePopovers() {
  $('#notifications').hidden = $('#searchResults').hidden = true;
  $('#bellBtn').setAttribute('aria-expanded', 'false');
}
$('#bellBtn').onclick = () => {
  const box = $('#notifications'), open = box.hidden;
  closePopovers();
  box.hidden = !open;
  $('#bellBtn').setAttribute('aria-expanded', open);
  bellSeen = true; $('#bellDot').hidden = true;
};
$('#globalSearch').oninput = (e) => {
  const q = e.target.value.trim().toLowerCase(), box = $('#searchResults');
  if (!q || !tickets) { box.hidden = true; return; }
  const found = [
    ...tickets.filter((t) => `${t.id} ${t.title}`.toLowerCase().includes(q)).slice(0, 4).map((t) => [`#/tickets?open=${encodeURIComponent(t.id)}`, t.title, t.id]),
    ...articles.filter((a) => a.title.toLowerCase().includes(q)).slice(0, 4).map((a) => [`#/knowledge?open=${encodeURIComponent(a.title)}`, a.title, `Article, ${a.category}`]),
  ];
  box.innerHTML = found.map(([href, title, meta]) => `<a href="${href}"><strong>${esc(title)}</strong><small>${esc(meta)}</small></a>`).join('') || '<p class="muted">No results.</p>';
  box.hidden = false;
};

/* ---------- navigation ---------- */
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  $('#menuBtn').setAttribute('aria-expanded', open);
}
$('#menuBtn').onclick = () => setMenu(!document.body.classList.contains('menu-open'));
$('#scrim').onclick = () => setMenu(false);
$('#collapseBtn').onclick = () => { prefs.collapsed = !prefs.collapsed; savePrefs(); setTimeout(moveIndicator, 260); };

function moveIndicator() {
  const active = $('.nav a[aria-current]');
  if (!active) return;
  Object.assign($('#navIndicator').style, { transform: `translateY(${active.offsetTop}px)`, height: `${active.offsetHeight}px` });
}

let currentRoute = '', renderId = 0;
async function render() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const route = views[path] ? path : 'dashboard';
  const id = ++renderId, el = $('#view');
  const index = Object.keys(TITLES).indexOf(route);
  if (index !== (window.lastIndex || 0)) pageDir = index > (window.lastIndex || 0) ? 1 : -1;
  lastIndex = index;
  waveNav();
  const old = $('.view', el);
  if (old && !motionOff()) {
    await old.animate({ opacity: [1, 0], translate: ['0 0', `${(window.pageDir || 1) * -70}px 0`], scale: [1, 0.98] },
      { duration: 150, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' }).finished;
    if (id !== renderId) return;
  }
  currentRoute = route;
  setMenu(false); closePopovers();
  if ($('#drawer').open) $('#drawer').close();
  $('#pageTitle').textContent = TITLES[route];
  document.title = `${TITLES[route]} | Smart IT Help Desk`;
  $$('.nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.route === route));
  moveIndicator();
  if (!tickets) el.innerHTML = skeleton();
  try { await loadData(); } catch (err) {
    if (id !== renderId) return;
    el.innerHTML = `<div class="empty">${icon('alert')}<h3>Your data did not load</h3><p>${esc(err.message)}</p><button class="btn" type="button" id="retry">Try again</button></div>`;
    $('#retry').onclick = () => render();
    return;
  }
  if (id !== renderId) return; // the user navigated again while loading
  const view = document.createElement('div');
  view.className = 'view';
  el.replaceChildren(view);
  views[route](view, new URLSearchParams(query));
  stagger(view);
}

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('.status-form');
  if (!form) return;
  e.preventDefault();
  const button = $('button', form);
  if (button.disabled) return;
  button.disabled = true;
  try {
    const updated = await Api.updateStatus(form.dataset.id, form.elements.status.value);
    tickets = tickets.map((t) => (t.id === updated.id ? updated : t));
    toast(`${updated.id} is now ${updated.status}`);
    renderNotifications();
    await render();
    openTicket(updated.id);
  } catch (err) { button.disabled = false; toast(err.message, 'error'); }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search, .bell-wrap')) closePopovers();
  const row = e.target.closest('tr[data-ticket]');
  if (row) openTicket(row.dataset.ticket);
  const del = e.target.closest('[data-delete]');
  if (del && confirm('Delete this ticket and its history? This cannot be undone.')) {
    del.disabled = true;
    Api.deleteTicket(del.dataset.delete).then(async () => {
      $('#drawer').close(); await loadData(true); render(); toast('Ticket deleted');
    }).catch((err) => { del.disabled = false; toast(err.message, 'error'); });
  }
  const classify = e.target.closest('[data-classify]');
  if (classify) {
    classify.disabled = true; classify.textContent = 'Running the reasoner...';
    Api.classify(classify.dataset.classify).then(async (t) => {
      tickets = tickets.map((x) => (x.id === t.id ? t : x));
      toast(`${t.id} classified as ${t.category}`); await render(); openTicket(t.id);
    }).catch((err) => { classify.disabled = false; classify.textContent = 'Classify with the reasoner'; toast(err.message, 'error'); });
  }
  const resolve = e.target.closest('[data-resolve]');
  if (resolve) resolveTicket(resolve);
  const d = $('#drawer');
  if (e.target === d || e.target.closest('[data-close]')) d.close();
  // clicking a link to the current hash does not fire hashchange
  const link = e.target.closest('a[href^="#/"]');
  if (link) { closePopovers(); if (link.getAttribute('href') === location.hash) render(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePopovers(); setMenu(false); } });
$('.skip').onclick = (e) => { e.preventDefault(); $('#view').focus(); };
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
window.addEventListener('resize', moveIndicator);
document.fonts?.ready.then(moveIndicator);

applyPrefs();
/* ---------- sign in ---------- */
function showAuth(message) {
  $('.auth')?.remove();
  document.body.classList.add('signed-out');
  const box = document.createElement('div');
  box.className = 'auth';
  // a calm, living backdrop: drifting light, a moving grid and rising specks (transform and opacity only, so it stays smooth)
  const specks = Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--s:${3 + (i * 7) % 5}px;--d:${9 + (i * 5) % 9}s;--w:${-(i * 1.7).toFixed(1)}s"></i>`).join('');
  box.innerHTML = `<div class="auth-bg" aria-hidden="true"><span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span><span class="grid"></span><span class="specks">${specks}</span></div>
    <div class="auth-wrap">
    <form class="panel form auth-card" novalidate>
      <span class="auth-shine" aria-hidden="true"></span>
      <span class="brand-mark auth-logo" style="--i:0"><svg aria-hidden="true"><use href="#i-logo"/></svg><i class="ring"></i><i class="ring r2"></i></span>
      <h1 style="--i:1">Smart IT Help Desk</h1>
      <p class="muted" id="authNote" style="--i:2">${esc(message || 'Sign in to send and follow your tickets.')}</p>
      <div class="segmented two" style="--i:3" role="group" aria-label="Sign in or create an account">
        <label><input type="radio" name="mode" value="login" checked><span>Sign in</span></label>
        <label><input type="radio" name="mode" value="register"><span>Create account</span></label></div>
      <div class="only-register"><label>Full name<input name="name" autocomplete="name" maxlength="80"></label></div>
      <label style="--i:4">University email<input name="email" type="email" autocomplete="email" required></label>
      <label style="--i:5">Password<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>
      <small class="field-error" id="authError" role="alert"></small>
      <button class="btn auth-btn" type="submit" style="--i:6"><span class="spin" aria-hidden="true"></span><span class="txt">Sign in</span></button>
    </form>
    <p class="auth-tip" aria-live="off"><span>Your report is classified by an ontology reasoner.</span><span>Follow every ticket from submission to solution.</span><span>Find quick fixes in the knowledge base.</span></p></div>`;
  document.body.append(box);
  const form = $('form', box), error = $('#authError', box), button = $('.auth-btn', form), label = $('.txt', button);
  const shake = () => { if (!motionOff()) form.animate([{ translate: '0' }, { translate: '-10px' }, { translate: '9px' }, { translate: '-6px' }, { translate: '3px' }, { translate: '0' }], { duration: 420, easing: 'ease-out' }); };

  // the card leans toward the pointer and a soft light follows it
  const wrap = $('.auth-wrap', box);
  let frame = 0;
  box.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || motionOff() || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const r = form.getBoundingClientRect();
      form.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - 0.5) * 7}deg`);
      form.style.setProperty('--rx', `${(0.5 - ((e.clientY - r.top) / r.height)) * 6}deg`);
      form.style.setProperty('--mx', `${e.clientX - r.left}px`);
      form.style.setProperty('--my', `${e.clientY - r.top}px`);
      box.style.setProperty('--px', `${(e.clientX / innerWidth - 0.5) * 2}`);
      box.style.setProperty('--py', `${(e.clientY / innerHeight - 0.5) * 2}`);
    });
  });
  wrap.addEventListener('pointerleave', () => { form.style.setProperty('--rx', '0deg'); form.style.setProperty('--ry', '0deg'); });

  const sync = () => {
    const register = form.mode.value === 'register';
    form.classList.toggle('registering', register);
    label.textContent = register ? 'Create account' : 'Sign in';
    form.password.autocomplete = register ? 'new-password' : 'current-password';
    $('#authNote').textContent = register ? 'Create an account to start sending tickets.' : 'Sign in to send and follow your tickets.';
    error.textContent = '';
  };
  $$('[name=mode]', form).forEach((r) => r.addEventListener('change', sync));
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    if (!form.email.value.trim() || form.password.value.length < 6) { error.textContent = 'Enter your email and a password of at least 6 characters.'; shake(); return; }
    button.disabled = true; form.classList.add('busy'); error.textContent = '';
    try {
      const data = { email: form.email.value, password: form.password.value, name: form.name.value };
      me = await (form.mode.value === 'register' ? Api.register(data) : Api.login(data));
      form.classList.remove('busy'); form.classList.add('ok');
      label.textContent = `Welcome, ${me.name.split(' ')[0]}`;
      setTimeout(() => location.reload(), motionOff() ? 100 : 950);
    } catch (err) {
      form.classList.remove('busy'); error.textContent = err.message; button.disabled = false; shake();
    }
  };
  form.email.focus({ preventScroll: true });
}
window.addEventListener('auth-required', () => { if (!$('.auth')) showAuth('Your session ended. Sign in again.'); });

async function start() {
  applyPrefs();
  try { me = await Api.me(); } catch { me = null; }
  if (!me) { showAuth(); return; }
  if (!CONFIG.USE_MOCK) {
    prefs.name = me.name; prefs.email = me.email; savePrefs();
    if (isAdmin()) { TITLES.tickets = 'All Tickets'; $('[data-route=tickets] .label').textContent = 'All Tickets'; $('[data-route=tickets]').title = 'All Tickets'; }
  }
  applyPrefs();
  render();
}
start();

/* ---------- pointer motion (mouse only, off with reduced motion) ---------- */
(() => {
  const MAGNET = '.btn, .icon-btn, .chip, .topbar > .avatar, .nav a, .collapse-btn';
  const GLOW = '.stat, .quick a, details.card, .chip';
  const TILT = '.stat, .quick a';
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));
  let pulled = null, tilted = null;

  const release = () => { if (pulled) pulled.style.translate = ''; pulled = null; };
  const flatten = () => { tilted?.style.removeProperty('--rx'); tilted?.style.removeProperty('--ry'); tilted = null; };

  let latest = null;
  const follow = () => {
    const e = latest;
    latest = null;
    const magnet = e.target.closest(MAGNET), glow = e.target.closest(GLOW), tilt = e.target.closest(TILT);

    for (const el of [magnet, glow]) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
    glow?.classList.add('glow');

    if (magnet !== pulled) release();
    if (tilt !== tilted) flatten();
    if (motionOff()) return;

    if (magnet) {
      const r = magnet.getBoundingClientRect();
      const [ox, oy] = (magnet.style.translate || '0px 0px').split(' ').map((v) => parseFloat(v) || 0);
      const dx = e.clientX - (r.left - ox + r.width / 2), dy = e.clientY - (r.top - (oy || 0) + r.height / 2);
      magnet.style.translate = `${clamp(dx * 0.22, 10)}px ${clamp(dy * 0.35, 7)}px`;
      pulled = magnet;
    }
    if (tilt) {
      const r = tilt.getBoundingClientRect();
      tilt.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
      tilt.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`);
      tilted = tilt;
    }
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!latest) requestAnimationFrame(follow);
    latest = e;
  });
  document.documentElement.addEventListener('pointerleave', () => { release(); flatten(); });

  document.addEventListener('pointerdown', (e) => {
    const button = e.target.closest('.btn');
    if (!button || motionOff()) return;
    const r = button.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    const wave = document.createElement('span');
    wave.className = 'ripple';
    Object.assign(wave.style, { width: `${size}px`, height: `${size}px`, left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px` });
    button.append(wave);
    setTimeout(() => wave.remove(), 650);
  });

  const nav = $('.nav'), hover = document.createElement('span');
  hover.className = 'nav-hover';
  hover.setAttribute('aria-hidden', 'true');
  nav.prepend(hover);
  $$('a', nav).forEach((a) => a.addEventListener('pointerenter', () => { hover.style.transform = `translateY(${a.offsetTop}px)`; hover.style.opacity = 1; }));
  nav.addEventListener('pointerleave', () => { hover.style.opacity = 0; });
})();

/* Each kind of element enters from its own side. dir follows the sidebar order:
   1 = moving down the menu, -1 = moving back up. */
var pageDir, lastIndex;
function stagger(view) {
  if (motionOff()) return;
  const spring = 'cubic-bezier(.22,1.3,.36,1)', smooth = 'cubic-bezier(.16,1,.3,1)';
  const enter = (selector, from, { delay = 0, step = 70, duration = 650, easing = smooth } = {}) =>
    $$(selector, view).forEach((el, i) => el.animate(
      [{ opacity: 0, ...from(i) }, { opacity: 1, translate: '0 0', scale: 1 }],
      { duration, easing, delay: delay + Math.min(i * step, 600), fill: 'backwards' }));

  view.animate({ opacity: [0, 1], translate: [`${(window.pageDir || 1) * 70}px 0`, '0 0'] }, { duration: 500, easing: smooth });
  enter('.hero h1, .hero p, .intro > *', () => ({ translate: '-50px 0' }));
  enter('.stat', () => ({ translate: '0 -60px', scale: 0.92 }), { delay: 120, step: 90, easing: spring });
  enter('.panel, .hero .path li', () => ({ translate: '0 40px' }), { delay: 150, step: 90 });
  enter('.tickets tbody tr', () => ({ translate: `${(window.pageDir || 1) * 60}px 0` }), { delay: 300, step: 60 });
  enter('.quick a, .articles details', (i) => ({ translate: `${i % 2 ? 70 : -70}px 0` }), { delay: 300 });
  enter('.form > label, .form > .row, .form fieldset, .toggle', () => ({ translate: '-40px 0' }), { delay: 200 });
  enter('.btn, .chip, .segmented label', () => ({ translate: '0 -45px', scale: 0.7 }), { delay: 350, step: 60, duration: 700, easing: spring });
  $('#pageTitle').animate({ opacity: [0, 1], translate: ['0 -22px', '0 0'] }, { duration: 450, easing: spring });
}

/* soft light that follows the mouse across the page */
(() => {
  const light = document.createElement('div');
  light.className = 'cursor-light';
  light.setAttribute('aria-hidden', 'true');
  document.body.prepend(light);
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    light.style.opacity = 1;
    light.style.translate = `${e.clientX}px ${e.clientY}px`;
  });
  document.documentElement.addEventListener('pointerleave', () => { light.style.opacity = 0; });
})();

/* ---------- the help desk assistant: an original screen-headed robot ---------- */
const ACTIONS = [
  ['wifi', 'Internet', '#/create?type=0', 'Wi-Fi acting up? Let us trace it.'],
  ['laptop', 'Hardware', '#/create?type=1', 'Laptop trouble? Tell me what it does.'],
  ['app', 'Software', '#/create?type=2', 'An app will not behave? Send me the error.'],
  ['key', 'Account', '#/create?type=3', 'Locked out? We can get you back in.'],
  ['ticket', 'My tickets', '#/tickets', 'Here is everything you have sent us.'],
  ['book', 'Guides', '#/knowledge', 'Want to try a quick fix first?'],
];
const greeting = () => `Hi ${prefs.name}, I am Smart IT. What is not working today?`;

function assistantStage(open, resolved) {
  return `<section class="hero stage" data-mood="smile">
    <div class="stage-text">
      <h1>Welcome back, <span data-name>${esc(prefs.name)}</span></h1>
      <p>Your university technical support, simplified.</p>
      <div class="speech" aria-hidden="true"><span id="speech"></span><i></i></div>
      <div class="pills">${ACTIONS.map(([ic, label, href, line], i) => `<a class="pill" style="--i:${i}" href="${href}" data-mood="${ic}" data-line="${line}">${icon(ic)}${label}</a>`).join('')}</div>
      <a class="btn" href="#/create">${icon('plus')}Create New Ticket</a>
    </div>
    <div class="scene">
      <div class="bubble" role="status" hidden></div>
      <span class="orbit" aria-hidden="true"><i></i><i></i><i></i></span>
      <div class="ring"></div><div class="ring two"></div>
      <div class="platform"><i></i><i></i></div><div class="contact"></div>
      <div class="bot" role="button" tabindex="0" aria-label="Talk to Smart IT">
        <span class="arm left"><i></i><b></b></span><span class="arm right"><i></i><b></b></span>
        <div class="head">
          <span class="layer back"></span><span class="layer mid"></span><span class="layer shell"></span>
          <span class="ear left"><i></i></span><span class="ear right"><i></i></span><span class="antenna"><b></b></span>
          <div class="face"><span class="glass"></span><span class="scan"></span><small class="hud">Smart IT <i></i> online</small>
            <span class="corners"></span><span class="cheek left"></span><span class="cheek right"></span>
            <div class="eyes"><b></b><b></b></div>
            <svg class="mouth" viewBox="0 0 60 24"><path d="M10 6q20 18 40 0"/></svg>
            <div class="mood">${ACTIONS.map(([ic]) => `<span data-icon="${ic}">${icon(ic)}</span>`).join('')}</div>
          </div>
        </div>
        <div class="neck"></div>
        <div class="torso"><span class="shoulder left"></span><span class="shoulder right"></span><span class="belt"></span><span class="thruster"></span><span class="bolt a"></span><span class="bolt b"></span><span class="core">${icon('logo')}</span><strong class="plate">Smart IT</strong><span class="meter"><i></i><i></i><i></i><i></i><i></i></span></div>
      </div>
      <span class="float-card one">${icon('inbox')}<b>${open}</b> open</span>
      <span class="float-card two">${icon('check')}<b>${resolved}</b> resolved</span>
      <span class="float-card three">${icon('clock')}Support on campus</span>
    </div>
  </section>`;
}

let typing;
function say(text) {
  const el = $('#speech');
  if (!el) return;
  clearInterval(typing);
  if (motionOff()) { el.textContent = text; return; }
  let n = 0;
  typing = setInterval(() => { el.textContent = text.slice(0, ++n); if (n >= text.length || !el.isConnected) clearInterval(typing); }, 24);
}

function startAssistant(view) {
  const stage = $('.stage', view);
  say(greeting());
  wireRobot(stage);
  idleLife(stage);
  $$('.pill', stage).forEach((pill) => {
    const on = () => { stage.dataset.mood = pill.dataset.mood; say(pill.dataset.line); };
    const off = () => { stage.dataset.mood = 'smile'; say(greeting()); };
    pill.addEventListener('pointerenter', on); pill.addEventListener('focus', on);
    pill.addEventListener('pointerleave', off); pill.addEventListener('blur', off);
  });
}

/* quiet idle behaviour: one greeting on arrival, then an occasional change of expression */
function idleLife(stage) {
  setTimeout(() => {
    if (!stage.isConnected || motionOff()) return;
    stage.classList.add('waving');
    setTimeout(() => stage.classList.remove('waving'), 2700);
  }, 1400);
  const faces = ['happy', 'wink', 'think', 'happy'];
  const tick = () => {
    if (!stage.isConnected) return;
    const busy = stage.dataset.voice || stage.dataset.face || stage.dataset.mood !== 'smile';
    if (!busy && !motionOff()) {
      stage.dataset.face = faces[Math.floor(Math.random() * faces.length)];
      stage.dataset.idle = '1';
      setTimeout(() => { if (stage.dataset.idle) { delete stage.dataset.idle; delete stage.dataset.face; } }, 1600);
    }
    setTimeout(tick, 9000 + Math.random() * 7000);
  };
  setTimeout(tick, 7000);
}

/* the head eases toward the mouse; the loop sleeps once it gets there */
(() => {
  let tx = 0, ty = 0, x = 0, y = 0, running = false;
  const frame = () => {
    const stage = $('.stage');
    if (!stage) { running = false; return; }
    x += (tx - x) * 0.09; y += (ty - y) * 0.09;
    stage.style.setProperty('--lx', x.toFixed(3));
    stage.style.setProperty('--ly', y.toFixed(3));
    running = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
    if (running) requestAnimationFrame(frame);
  };
  const aim = (nx, ny) => { tx = nx; ty = ny; if (!running) { running = true; requestAnimationFrame(frame); } };
  document.addEventListener('pointermove', (e) => {
    const head = $('.stage .head');
    if (!head || motionOff()) return;
    const r = head.getBoundingClientRect();
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    aim(clamp((e.clientX - r.left - r.width / 2) / (innerWidth * 0.4)), clamp((e.clientY - r.top - r.height / 2) / (innerHeight * 0.5)));
  });
  document.documentElement.addEventListener('pointerleave', () => aim(0, 0));
})();

/* ---------- extras ---------- */
function waveNav() {
  if (motionOff()) return;
  $$('.nav a').forEach((link, i) => link.animate(
    [{ transform: 'translateX(-36px)', opacity: 0 }, { transform: 'translateX(8px)', opacity: 1, offset: 0.65 }, { transform: 'translateX(0)', opacity: 1 }],
    { duration: 520, delay: i * 65, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
}

function progress(t) {
  const reached = t.status === 'Resolved' || t.status === 'Closed' ? 4 : t.status === 'In Progress' ? 3 : t.department ? 2 : 1;
  return `<ol class="progress-steps" aria-label="Ticket progress">${['Submitted', 'Assigned', 'In progress', 'Resolved']
    .map((label, i) => `<li class="${i < reached ? 'ok' : ''}" style="--i:${i}">${label}</li>`).join('')}</ol>`;
}

function exportCsv(list) {
  if (!list.length) { toast('No tickets to export.', 'error'); return; }
  // a leading quote stops spreadsheet apps from running text as a formula
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['Ticket ID', 'Title', 'Category', 'Department', 'Priority', 'Status', 'Date'],
    ...list.map((t) => [t.id, t.title, t.category, t.department, t.priority, t.status, fmtDate(t.createdAt)])];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  link.download = 'my-tickets.csv';
  link.click();
  URL.revokeObjectURL(link.href);
  toast(`${list.length} tickets exported`);
}

document.addEventListener('click', async (e) => {
  const copy = e.target.closest('[data-copy]');
  if (copy) {
    try { await navigator.clipboard.writeText(copy.dataset.copy); toast('Ticket ID copied'); }
    catch { toast('Copy is not available in this browser.', 'error'); }
  }
  const helped = e.target.closest('[data-helped]');
  if (helped) { helped.closest('.helpful').innerHTML = '<span class="muted">Good to hear it is fixed.</span>'; }
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('.comment');
  if (!form) return;
  e.preventDefault();
  const text = form.elements.text.value.trim();
  if (!text) return;
  try {
    const updated = await Api.addComment(form.dataset.id, text);
    tickets = tickets.map((t) => (t.id === updated.id ? updated : t));
    renderNotifications();
    openTicket(updated.id);
    toast('Comment added');
  } catch (err) { toast(err.message, 'error'); }
});

/* ---------- robot voice (Web Speech API) ---------- */
let botVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  botVoice = voices.find((v) => v.lang.startsWith('en') && /Google|Natural|Aria|Jenny|Guy|Daniel/i.test(v.name))
    || voices.find((v) => v.lang.startsWith('en'))
    || voices[0] || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

let voiceId = 0;
function speakLine(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  if (botVoice) utter.voice = botVoice;
  utter.lang = 'en-US';
  utter.rate = 1.03;
  utter.pitch = 1.12;
  const id = ++voiceId;   // only the newest utterance may clear the state
  utter.onstart = () => { const s = $('.stage'); if (s) s.dataset.voice = 'on'; };
  utter.onend = utter.onerror = () => { const s = $('.stage'); if (s && id === voiceId) delete s.dataset.voice; };
  speechSynthesis.speak(utter);
}

/* ---------- robot personality: a new line, face and move on every click ---------- */
const LINES = [
  'What can I help you with?', 'Hi there! Need a hand?', 'Is the Wi-Fi giving you trouble?', 'Tell me what broke, I am listening.',
  'Forgot your password? It happens.', 'Have you tried turning it off and on?', 'Beep boop! Smart IT at your service.',
  'Copy the exact error message, it helps a lot.', 'Your laptop is acting strange? Let us look.', 'Good luck with your studies today!',
  'A clear title gets you help faster.', 'Check the guides, the fix may be one minute away.', 'Save your work before restarting.', 'I am happy you stopped by!',
];
const armUp = (side, deg) => [{ transform: `rotate(${side * 14}deg)` }, { transform: `rotate(${side * deg}deg)`, offset: 0.25 },
  { transform: `rotate(${side * (deg - 30)}deg)`, offset: 0.5 }, { transform: `rotate(${side * deg}deg)`, offset: 0.75 }, { transform: `rotate(${side * 14}deg)` }];
const MOVES = [
  { face: 'happy', parts: { '.arm.right': armUp(-1, 150) } },                                                   // wave
  { face: 'surprised', parts: { '.bot': [{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-70px) scale(.96,1.06)' }, { transform: 'scale(1.05,.93)' }, { transform: 'none' }] } }, // jump
  { face: 'wink', parts: { '.bot': [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }] } },       // spin
  { face: 'laugh', parts: { '.bot': ['0', '-9deg', '9deg', '-9deg', '9deg', '0'].map((r) => ({ transform: `rotate(${r})` })), '.arm.left': armUp(1, 110), '.arm.right': armUp(-1, 110) } }, // dance
  { face: 'love', parts: { '.arm.left': armUp(1, 160), '.arm.right': armUp(-1, 160), '.bot': [{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }] } }, // cheer
  { face: 'think', parts: { '.head': [{ rotate: '0deg' }, { rotate: '-14deg', offset: 0.25 }, { rotate: '-14deg', offset: 0.75 }, { rotate: '0deg' }], '.arm.right': armUp(-1, 120) } }, // think
  { face: 'happy', parts: { '.head': ['0 0', '0 20px', '0 -4px', '0 16px', '0 0'].map((t) => ({ translate: t })) } }, // nod
  { face: 'wink', parts: { '.bot': [{ transform: 'none' }, { transform: 'perspective(600px) rotateX(24deg)', offset: 0.4 }, { transform: 'perspective(600px) rotateX(24deg)', offset: 0.6 }, { transform: 'none' }] } }, // bow
];

let bag = [], moveIndex = 0, calm;
/* every line is said once before any of them comes back; the first click always offers help */
function nextLine() {
  if (!bag.length) bag = moveIndex ? LINES.map((_, i) => i).sort(() => Math.random() - 0.5) : [...LINES.keys()].slice(1).sort(() => Math.random() - 0.5).concat(0);
  return LINES[bag.pop()];
}
function wireRobot(stage) {
  const bot = $('.bot', stage), bubble = $('.bubble', stage);
  const act = () => {
    const line = nextLine();
    speakLine(line);
    const move = MOVES[moveIndex++ % MOVES.length];
    clearTimeout(calm);
    stage.dataset.mood = 'smile';
    stage.dataset.face = move.face;
    delete stage.dataset.idle;
    bubble.textContent = line;
    bubble.hidden = false;
    calm = setTimeout(() => { delete stage.dataset.face; bubble.hidden = true; }, 2600);
    if (motionOff()) return;
    bubble.animate([{ opacity: 0, transform: 'translate(-50%, 14px) scale(.7)' }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)' }],
      { duration: 350, easing: 'cubic-bezier(.22,1.4,.36,1)' });
    for (const [selector, frames] of Object.entries(move.parts)) {
      const el = selector === '.bot' ? bot : $(selector, stage);
      el.getAnimations().forEach((a) => a.id === 'act' && a.cancel());
      el.animate(frames, { duration: 1200, easing: 'ease-in-out' }).id = 'act';
    }
    sparks($('.scene', stage));
  };
  bot.addEventListener('click', act);
  bot.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
}

function sparks(scene) {
  for (let i = 0; i < 12; i++) {
    const dot = document.createElement('span');
    dot.className = 'spark';
    scene.append(dot);
    const angle = (i / 12) * Math.PI * 2, far = 120 + (i % 3) * 35;
    dot.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far}px) scale(0)`, opacity: 0 }],
      { duration: 800, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => dot.remove();
  }
}
