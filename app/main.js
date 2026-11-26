// HomeLedger — app shell: state, routing, and wiring.
// State lives in localStorage under one key; the seed ledger from data.js
// is only used the first time (or after a reset), so every edit persists.
import { CATEGORIES, HOUSEHOLD, MONTHLY_HISTORY, MONTH_LABELS, SEED_GOALS, SEED_TRANSACTIONS } from './data.js';
import { dashboardView, transactionsView, budgetsView, goalsView, reportsView } from './views.js';

const STORE_KEY = 'homeledger-v1';
const view = document.getElementById('view');

function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

let state = loadState();
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode: keep working in memory */ }
}

// --- helpers shared with the views ---------------------------------------
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function catById(id) { return CATEGORIES.find((c) => c.id === id); }
function monthTx(month) { return state.transactions.filter((t) => t.date.startsWith(month)); }
function totalsFor(month) {
  const list = monthTx(month);
  const income = list.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const spending = list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  return { income, spending, count: list.filter((t) => t.type === 'expense').length };
}
function categorySpending(month) {
  const list = monthTx(month).filter((t) => t.type === 'expense');
  return CATEGORIES.map((c) => ({
    ...c,
    budget: state.budgets[c.id] ?? c.budget,
    spent: list.filter((t) => t.category === c.id).reduce((a, t) => a + t.amount, 0),
  }));
}
function trendRows() {
  const rows = MONTHLY_HISTORY.map((m) => ({ label: m.label, income: m.income, spending: m.spending }));
  const oct = totalsFor('2026-10');
  const nov = totalsFor('2026-11');
  rows.push({ label: 'Oct', income: oct.income, spending: oct.spending });
  rows.push({ label: 'Nov', income: nov.income, spending: nov.spending });
  return rows;
}
function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}`;
}

// --- page-local UI state (not persisted) ---------------------------------
let txFilter = { month: '', category: '', q: '' };
let editingTx = null;
let reportMonth = '2026-11';

function ctx() {
  return {
    state, household: HOUSEHOLD, categories: CATEGORIES, monthLabels: MONTH_LABELS,
    month: HOUSEHOLD.month, txFilter, editingTx, reportMonth,
    esc, catById, monthTx, totalsFor, categorySpending, trendRows, fmtDate,
  };
}

// --- routing ---------------------------------------------------------------
const ROUTES = {
  '': dashboardView,
  transactions: transactionsView,
  budgets: budgetsView,
  goals: goalsView,
  reports: reportsView,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  view.innerHTML = ROUTES[route](ctx());
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', (a.dataset.nav === 'dashboard' && route === '') || a.dataset.nav === route);
  });
  window.scrollTo(0, 0);
}

// --- events (delegation: one listener for the whole app) --------------------
document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === 'txForm') {
    const amount = Math.round(Number(data.get('amount')));
    const category = String(data.get('category'));
    const type = String(data.get('type'));
    if (!amount || amount <= 0) return;
    const tx = {
      id: editingTx ?? `u${Date.now()}`,
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim().slice(0, 80),
      category: type === 'income' ? 'income' : category,
      amount,
      type,
    };
    if (editingTx) {
      const i = state.transactions.findIndex((t) => t.id === editingTx);
      if (i >= 0) state.transactions[i] = tx;
      editingTx = null;
    } else {
      state.transactions.push(tx);
    }
    saveState();
    render();
    return;
  }

  if (form.id === 'goalForm') {
    const target = Math.round(Number(data.get('target')));
    const saved = Math.round(Number(data.get('saved') || 0));
    const monthly = Math.round(Number(data.get('monthly')));
    const name = String(data.get('name')).trim().slice(0, 60);
    if (!name || !target || target <= 0 || !monthly || monthly <= 0) return;
    state.goals.push({ id: `g${Date.now()}`, name, note: 'Added by the household.', target, saved: Math.max(0, saved), monthly });
    saveState();
    render();
    return;
  }

  const budgetId = form.dataset.budgetForm;
  if (budgetId) {
    const amount = Math.round(Number(data.get('budget')));
    if (Number.isFinite(amount) && amount >= 0) {
      state.budgets[budgetId] = amount;
      saveState();
      render();
    }
    return;
  }

  const goalId = form.dataset.goalForm;
  if (goalId) {
    const amount = Math.round(Number(data.get('amount')));
    const goal = state.goals.find((g) => g.id === goalId);
    if (goal && amount > 0) {
      goal.saved += amount;
      saveState();
      render();
    }
  }
});

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== el.dataset.id);
    if (editingTx === el.dataset.id) editingTx = null;
    saveState();
    render();
  }
  if (action === 'edit-tx') {
    editingTx = el.dataset.id;
    render();
    document.getElementById('txForm')?.scrollIntoView({ block: 'start' });
  }
  if (action === 'cancel-edit') {
    editingTx = null;
    render();
  }
  if (action === 'clear-filters') {
    txFilter = { month: '', category: '', q: '' };
    render();
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'fMonth') { txFilter.month = el.value; render(); }
  if (el.id === 'fCat') { txFilter.category = el.value; render(); }
  if (el.id === 'reportMonth') { reportMonth = el.value; render(); }
});
document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'fQ') {
    txFilter.q = el.value;
    // Re-render only the list part would be nicer; a full render keeps the
    // totals honest, and typing in a 50-row table is still instant.
    const pos = el.selectionStart;
    render();
    const next = document.getElementById('fQ');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  }
});

window.addEventListener('hashchange', render);
render();
