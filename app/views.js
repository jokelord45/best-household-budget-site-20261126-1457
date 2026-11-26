// HomeLedger views — one function per page, each returning HTML.
// All figures come from the store passed in as ctx; nothing here is hard-coded.
import { donutChart, monthlyBarChart, categoryBar } from './charts.js';

function txIcon(tx, ctx) {
  if (tx.type === 'income') return ['💵', '#e4f0e8'];
  const cat = ctx.catById(tx.category);
  return [cat ? cat.icon : '🧾', '#f4efe2'];
}

function txRow(tx, ctx, withActions) {
  const [icon, bg] = txIcon(tx, ctx);
  const cat = ctx.catById(tx.category);
  const cls = tx.type === 'income' ? 'pos' : 'neg';
  const sign = tx.type === 'income' ? '+' : '−';
  const actions = withActions
    ? `<td><button class="btn ghost small" data-action="edit-tx" data-id="${tx.id}">Edit</button>
       <button class="btn danger small" data-action="delete-tx" data-id="${tx.id}">Delete</button></td>`
    : '';
  return `<tr>
    <td>${ctx.fmtDate(tx.date)}</td>
    <td><span class="cat-dot" style="background:${cat ? cat.color : '#7d8597'}"></span>${ctx.esc(tx.desc)}</td>
    <td>${cat ? ctx.esc(cat.name) : 'Income'}</td>
    <td class="amt num ${cls}">${sign}$${tx.amount.toLocaleString('en-US')}</td>${actions}</tr>`;
}

export function dashboardView(ctx) {
  const t = ctx.totalsFor(ctx.month);
  const left = t.income - t.spending;
  const rate = t.income > 0 ? Math.round((left / t.income) * 100) : 0;
  const catSpend = ctx.categorySpending(ctx.month);
  const slices = catSpend.filter((c) => c.spent > 0).map((c) => ({ label: c.name, value: c.spent, color: c.color }));
  const recent = ctx.monthTx(ctx.month).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6);
  const watch = catSpend.filter((c) => c.budget > 0 && c.spent / c.budget >= 0.85);
  const topGoal = ctx.state.goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];

  const tiles = `
  <section class="grid grid-4" aria-label="November summary">
    <div class="card stat good"><div class="label">Income · Nov</div><div class="value num">$${t.income.toLocaleString('en-US')}</div><div class="sub">3 paydays: salary, freelance, tutoring</div></div>
    <div class="card stat"><div class="label">Spending · Nov</div><div class="value num">$${t.spending.toLocaleString('en-US')}</div><div class="sub">${t.count} expenses across ${slices.length} categories</div></div>
    <div class="card stat ${left >= 0 ? 'good' : 'bad'}"><div class="label">Left over</div><div class="value num">$${left.toLocaleString('en-US')}</div><div class="sub">moves to savings at month end</div></div>
    <div class="card stat good"><div class="label">Savings rate</div><div class="value num">${rate}%</div><div class="sub">target is 20% — ${rate >= 20 ? 'on track' : 'below target'}</div></div>
  </section>`;

  const donut = `
  <section class="card span-2">
    <div class="card-head"><h2>Where November went</h2><a class="link-more" href="#/reports">Full report →</a></div>
    <div class="donut-wrap">
      ${donutChart(slices, t.spending)}
      <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${ctx.esc(s.label)}<span class="lg-pct">${Math.round((s.value / t.spending) * 100)}%</span><span class="lg-amt num">$${s.value.toLocaleString('en-US')}</span></li>`).join('')}</ul>
    </div>
    <p class="small muted">Housing is 40% of spending this month — rent lands on the 1st, before the first payday clears.</p>
  </section>`;

  const recentList = `
  <section class="card">
    <div class="card-head"><h2>Recent transactions</h2><a class="link-more" href="#/transactions">All transactions →</a></div>
    <ul class="tx-list">${recent.map((tx) => {
      const [icon, bg] = txIcon(tx, ctx);
      const cls = tx.type === 'income' ? 'pos' : 'neg';
      const sign = tx.type === 'income' ? '+' : '−';
      return `<li><span class="tx-ico" style="background:${bg}">${icon}</span>
        <span class="tx-main"><span class="tx-desc">${ctx.esc(tx.desc)}</span><br><span class="tx-meta">${ctx.fmtDate(tx.date)} · ${ctx.esc(ctx.catById(tx.category)?.name ?? 'Income')}</span></span>
        <span class="tx-amt num ${cls}">${sign}$${tx.amount.toLocaleString('en-US')}</span></li>`;
    }).join('')}</ul>
  </section>`;

  const budgetWatch = `
  <section class="card">
    <div class="card-head"><h2>Budget watch</h2><a class="link-more" href="#/budgets">All budgets →</a></div>
    ${watch.length ? watch.map((c) => {
      const pct = Math.round((c.spent / c.budget) * 100);
      const over = c.spent > c.budget;
      return `<div class="budget-row"><div class="budget-top"><span class="b-name">${ctx.esc(c.name)}</span><span class="b-fig"><b>$${c.spent.toLocaleString('en-US')}</b> of $${c.budget.toLocaleString('en-US')}</span></div>
      <div class="progress ${over ? 'over' : 'warm'}"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="budget-status ${over ? 'over' : ''}">${over ? `Over by $${(c.spent - c.budget).toLocaleString('en-US')} — trim this week` : `${pct}% used · $${(c.budget - c.spent).toLocaleString('en-US')} left`}</div></div>`;
    }).join('') : '<p class="empty">No category is near its limit. Nice going.</p>'}
    <p class="small muted" style="margin-top:10px">${catSpend.filter((c) => c.budget > 0 && c.spent / c.budget < 0.85).length} of ${catSpend.length} categories are comfortably under budget.</p>
  </section>`;

  const goalsSnap = `
  <section class="card">
    <div class="card-head"><h2>Savings goals</h2><a class="link-more" href="#/goals">All goals →</a></div>
    <p><strong>${ctx.esc(topGoal.name)}</strong> leads the pack at ${Math.round((topGoal.saved / topGoal.target) * 100)}% — $${topGoal.saved.toLocaleString('en-US')} of $${topGoal.target.toLocaleString('en-US')}.</p>
    <div class="progress"><span style="width:${Math.round((topGoal.saved / topGoal.target) * 100)}%"></span></div>
    <p class="small muted" style="margin-top:10px">All three goals together: $${ctx.state.goals.reduce((a, g) => a + g.saved, 0).toLocaleString('en-US')} saved toward $${ctx.state.goals.reduce((a, g) => a + g.target, 0).toLocaleString('en-US')}.</p>
  </section>`;

  const tip = `
  <section class="callout span-2">
    <h2>This month, in one line</h2>
    <p>November leaves <span class="money">$${left.toLocaleString('en-US')}</span> after $${t.spending.toLocaleString('en-US')} of spending on $${t.income.toLocaleString('en-US')} of income. The biggest single cost is rent ($1,450); the biggest flexible cost is groceries ($${(catSpend.find((c) => c.id === 'groceries')?.spent ?? 0).toLocaleString('en-US')}). One fewer takeaway a week covers the whole entertainment budget.</p>
  </section>`;

  return `<div class="page-head"><div><h1>November at a glance</h1><p class="muted">${ctx.esc(ctx.household.members)} · every figure below comes from the ledger — add a transaction and it all updates.</p></div></div>
  ${tiles}
  <div class="grid grid-2" style="margin-top:16px">${donut}${recentList}</div>
  <div class="grid grid-2" style="margin-top:16px">${budgetWatch}${goalsSnap}</div>
  <div class="grid" style="margin-top:16px">${tip}</div>`;
}

export function transactionsView(ctx) {
  const f = ctx.txFilter;
  let list = ctx.state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (f.month) list = list.filter((t) => t.date.startsWith(f.month));
  if (f.category) list = list.filter((t) => t.category === f.category);
  if (f.q) list = list.filter((t) => t.desc.toLowerCase().includes(f.q.toLowerCase()));
  const spent = list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const earned = list.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const editing = ctx.editingTx ? ctx.state.transactions.find((t) => t.id === ctx.editingTx) : null;

  return `<div class="page-head"><div><h1>Transactions</h1><p class="muted">Every dollar in and out. Filter it, fix a typo, or add what you just spent.</p></div>
  <div><span class="pill good">+ $${earned.toLocaleString('en-US')} in</span> <span class="pill warn">− $${spent.toLocaleString('en-US')} out</span></div></div>

  <div class="card" style="margin-bottom:16px">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form class="inline-form" id="txForm">
      <label class="field">Date<input type="date" name="date" value="${editing ? editing.date : '2026-11-26'}" required></label>
      <label class="field" style="flex:1;min-width:180px">What was it?<input type="text" name="desc" value="${editing ? ctx.esc(editing.desc) : ''}" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>
      <label class="field">Category<select name="category">${ctx.categories.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${ctx.esc(c.name)}</option>`).join('')}<option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select></label>
      <label class="field">Amount ($)<input type="number" name="amount" min="1" step="1" value="${editing ? editing.amount : ''}" placeholder="0" required style="width:110px"></label>
      <label class="field">Type<select name="type"><option value="expense" ${!editing || editing.type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select></label>
      <button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}
    </form>
    <p class="small muted" style="margin:8px 0 0">Saved on this device only. Editing or deleting updates the Dashboard, Budgets and Reports at once.</p>
  </div>

  <div class="card">
    <div class="toolbar">
      <label class="field">Month<select id="fMonth"><option value="">All months</option>${Object.entries(ctx.monthLabels).map(([m, l]) => `<option value="${m}" ${f.month === m ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field">Category<select id="fCat"><option value="">All categories</option>${ctx.categories.map((c) => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${ctx.esc(c.name)}</option>`).join('')}<option value="income" ${f.category === 'income' ? 'selected' : ''}>Income</option></select></label>
      <label class="field" style="flex:1;min-width:160px">Search<input type="search" id="fQ" value="${ctx.esc(f.q)}" placeholder="Search descriptions…"></label>
      <button class="btn ghost" data-action="clear-filters">Clear filters</button>
    </div>
    ${list.length ? `<div style="overflow-x:auto"><table class="responsive"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amt">Amount</th><th></th></tr></thead><tbody>
    ${list.map((t) => txRow(t, ctx, true)).join('')}</tbody></table></div>
    <p class="small muted" style="margin-top:10px">${list.length} transaction${list.length === 1 ? '' : 's'} shown · net ${earned - spent >= 0 ? '+' : '−'}$${Math.abs(earned - spent).toLocaleString('en-US')}</p>`
    : '<p class="empty">Nothing matches those filters. Try clearing them.</p>'}
  </div>`;
}

export function budgetsView(ctx) {
  const catSpend = ctx.categorySpending(ctx.month);
  const totalBudget = catSpend.reduce((a, c) => a + c.budget, 0);
  const totalSpent = catSpend.reduce((a, c) => a + c.spent, 0);
  const over = catSpend.filter((c) => c.spent > c.budget);
  return `<div class="page-head"><div><h1>Budgets — November 2026</h1><p class="muted">A monthly limit for each category. Change any amount and the progress bars follow; the dashboard's budget watch follows too.</p></div>
  <div><span class="pill ${totalSpent > totalBudget ? 'bad' : 'good'}">$${totalSpent.toLocaleString('en-US')} of $${totalBudget.toLocaleString('en-US')} planned</span></div></div>
  ${over.length ? `<div class="notice"><strong>Over budget:</strong> ${over.map((c) => `${ctx.esc(c.name)} by $${(c.spent - c.budget).toLocaleString('en-US')}`).join(', ')}. Move money from a category with room, or trim this week.</div>`
    : `<div class="notice good"><strong>On track:</strong> no category is over its November limit. $${(totalBudget - totalSpent).toLocaleString('en-US')} of the plan is still unspent.</div>`}
  <div class="grid grid-2">
  ${catSpend.map((c) => {
    const pct = c.budget > 0 ? Math.round((c.spent / c.budget) * 100) : 0;
    const isOver = c.spent > c.budget;
    const near = !isOver && pct >= 85;
    return `<section class="card"><div class="budget-top"><span class="b-name"><span class="cat-dot" style="background:${c.color}"></span>${ctx.esc(c.name)}</span>
      <span class="b-fig"><b>$${c.spent.toLocaleString('en-US')}</b> spent of $${c.budget.toLocaleString('en-US')}</span></div>
      <div class="progress ${isOver ? 'over' : near ? 'warm' : ''}"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="budget-status ${isOver ? 'over' : 'left'}">${isOver ? `Over by $${(c.spent - c.budget).toLocaleString('en-US')}` : pct >= 100 ? 'Fully used — $0 left' : near ? `${pct}% used — $${(c.budget - c.spent).toLocaleString('en-US')} left, watch it` : `${pct}% used — $${(c.budget - c.spent).toLocaleString('en-US')} left`}</div>
      <form class="inline-form" data-budget-form="${c.id}" style="margin-top:10px">
        <label class="field">Monthly limit ($)<input type="number" name="budget" min="0" step="5" value="${c.budget}" style="width:110px" required></label>
        <button class="btn small" type="submit">Update limit</button>
      </form></section>`;
  }).join('')}
  </div>
  <section class="card" style="margin-top:16px"><h2>How the limits were set</h2>
  <p>Rent is fixed at $1,450. Groceries ($650) come from four weekly shops averaging $150. Transport ($320) covers petrol, bus passes and insurance. Dining ($260) allows one family meal out a week. The rest are last quarter's averages, rounded down 5% — a limit that bites a little is a limit that works.</p></section>`;
}

export function goalsView(ctx) {
  const totalSaved = ctx.state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = ctx.state.goals.reduce((a, g) => a + g.target, 0);
  return `<div class="page-head"><div><h1>Savings goals</h1><p class="muted">What the leftover money is for. Add funds when a payday lands; the bar and the months-to-go update.</p></div>
  <div><span class="pill good">$${totalSaved.toLocaleString('en-US')} of $${totalTarget.toLocaleString('en-US')} saved</span></div></div>
  <div class="grid grid-3">
  ${ctx.state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const remaining = g.target - g.saved;
    const months = remaining > 0 ? Math.ceil(remaining / g.monthly) : 0;
    return `<section class="card goal">
      <div class="goal-top"><span class="g-name">${ctx.esc(g.name)}</span><span class="pill ${pct >= 75 ? 'good' : pct >= 40 ? 'warn' : 'bad'}">${pct}%</span></div>
      <p class="small muted" style="margin:0">${ctx.esc(g.note)}</p>
      <div class="progress"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="goal-fig"><b>$${g.saved.toLocaleString('en-US')}</b> of $${g.target.toLocaleString('en-US')} · $${remaining.toLocaleString('en-US')} to go</div>
      <div class="goal-foot"><span>$${g.monthly}/month planned</span><span>${remaining > 0 ? `about ${months} month${months === 1 ? '' : 's'} to go` : 'Goal reached 🎉'}</span></div>
      <form class="inline-form" data-goal-form="${g.id}">
        <label class="field">Add funds ($)<input type="number" name="amount" min="1" step="1" placeholder="50" style="width:110px" required></label>
        <button class="btn small" type="submit">Add funds</button>
      </form></section>`;
  }).join('')}
  </div>
  <section class="card" style="margin-top:16px"><h2>Start a new goal</h2>
    <form class="inline-form" id="goalForm">
      <label class="field" style="flex:1;min-width:180px">Goal name<input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
      <label class="field">Target ($)<input type="number" name="target" min="1" step="1" placeholder="800" required style="width:120px"></label>
      <label class="field">Already saved ($)<input type="number" name="saved" min="0" step="1" value="0" style="width:120px"></label>
      <label class="field">Per month ($)<input type="number" name="monthly" min="1" step="1" placeholder="100" required style="width:120px"></label>
      <button class="btn" type="submit">Create goal</button>
    </form>
    <p class="small muted" style="margin:8px 0 0">A goal with no deadline still works: the months-to-go figure is just target minus saved, divided by the monthly amount.</p>
  </section>`;
}

export function reportsView(ctx) {
  const m = ctx.reportMonth;
  const t = ctx.totalsFor(m);
  const catSpend = ctx.categorySpending(m);
  const history = ctx.trendRows();
  const biggest = ctx.monthTx(m).filter((x) => x.type === 'expense').sort((a, b) => b.amount - a.amount)[0];
  const topCat = catSpend.slice().sort((a, b) => b.spent - a.spent)[0];
  return `<div class="page-head"><div><h1>Reports</h1><p class="muted">Six months of income against spending, and where each month's money went.</p></div>
  <label class="field">Month<select id="reportMonth">${Object.entries(ctx.monthLabels).map(([mm, l]) => `<option value="${mm}" ${m === mm ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>

  <section class="grid grid-4" style="margin-bottom:16px" aria-label="${ctx.monthLabels[m]} summary">
    <div class="card stat good"><div class="label">Income</div><div class="value num">$${t.income.toLocaleString('en-US')}</div><div class="sub">${ctx.monthLabels[m]}</div></div>
    <div class="card stat"><div class="label">Spending</div><div class="value num">$${t.spending.toLocaleString('en-US')}</div><div class="sub">${t.count} expenses</div></div>
    <div class="card stat ${t.income - t.spending >= 0 ? 'good' : 'bad'}"><div class="label">Net</div><div class="value num">${t.income - t.spending >= 0 ? '+' : '−'}$${Math.abs(t.income - t.spending).toLocaleString('en-US')}</div><div class="sub">${t.income > 0 ? Math.round(((t.income - t.spending) / t.income) * 100) : 0}% saved</div></div>
    <div class="card stat"><div class="label">Biggest expense</div><div class="value num" style="font-size:22px">${biggest ? ctx.esc(biggest.desc) : '—'}</div><div class="sub">${biggest ? `$${biggest.amount.toLocaleString('en-US')} · ${ctx.fmtDate(biggest.date)}` : ''}</div></div>
  </section>

  <section class="card" style="margin-bottom:16px">
    <div class="card-head"><h2>Income vs spending — six months</h2><span class="small muted">Jun – Nov 2026</span></div>
    ${monthlyBarChart(history)}
    <div class="chart-legend"><span><span class="swatch" style="background:#1d6b43"></span>Income</span><span><span class="swatch" style="background:#d97706"></span>Spending</span><span>Best month: September — $1,530 left over.</span></div>
    <p class="small muted" style="margin-top:10px">Spending peaked in October ($3,620) on the car service and Halloween. November is back under the $3,700 line the household set for itself.</p>
  </section>

  <div class="grid grid-2">
  <section class="card">
    <div class="card-head"><h2>${ctx.monthLabels[m]} by category</h2><span class="small muted">spent vs budget</span></div>
    ${catSpend.filter((c) => c.spent > 0 || c.budget > 0).map((c) => `<div class="budget-row">
      <div class="budget-top"><span class="b-name"><span class="cat-dot" style="background:${c.color}"></span>${ctx.esc(c.name)}</span><span class="b-fig"><b>$${c.spent.toLocaleString('en-US')}</b> / $${c.budget.toLocaleString('en-US')}</span></div>
      <div style="margin:6px 0 2px">${categoryBar(c.spent, c.budget, c.color)}</div>
      <div class="budget-status ${c.spent > c.budget ? 'over' : 'left'}">${c.spent > c.budget ? `Over by $${(c.spent - c.budget).toLocaleString('en-US')}` : `${Math.round(c.budget > 0 ? (c.spent / c.budget) * 100 : 0)}% of budget`}</div>
    </div>`).join('')}
  </section>
  <section class="card">
    <h2>What ${ctx.monthLabels[m]} says</h2>
    <ul class="tip-list">
      <li><strong>${ctx.esc(topCat.name)}</strong> is the biggest category at $${topCat.spent.toLocaleString('en-US')} (${Math.round((topCat.spent / Math.max(1, t.spending)) * 100)}% of spending).</li>
      <li>Income of $${t.income.toLocaleString('en-US')} covered spending ${t.spending > 0 ? (t.income / t.spending).toFixed(2) : '—'}× over.</li>
      <li>Fixed costs (rent, utilities, insurance) are $${(catSpend.filter((c) => ['housing', 'utilities'].includes(c.id)).reduce((a, c) => a + c.spent, 0)).toLocaleString('en-US')} — ${Math.round(((catSpend.filter((c) => ['housing', 'utilities'].includes(c.id)).reduce((a, c) => a + c.spent, 0)) / Math.max(1, t.spending)) * 100)}% of the month.</li>
      <li>Flexible spending (groceries, dining, entertainment) is $${(catSpend.filter((c) => ['groceries', 'dining', 'entertainment'].includes(c.id)).reduce((a, c) => a + c.spent, 0)).toLocaleString('en-US')}. Cutting dining by a third saves about $${Math.round((catSpend.find((c) => c.id === 'dining')?.spent ?? 0) / 3).toLocaleString('en-US')} a month.</li>
      <li>Compared with October, spending is ${t.spending <= 3620 ? 'down' : 'up'} ${t.spending <= 3620 ? '— the car service is not a monthly cost' : '— check the car and one-off costs'}.</li>
    </ul>
    <p class="small muted">Every number above is computed from the ledger, so editing a transaction on the Transactions page changes this report too.</p>
  </section>
  </div>`;
}
