// HomeLedger seed ledger — the Alvarez household, November 2026.
// All figures are USD. Spending totals are computed from these transactions,
// so every page of the site agrees with every other page.
export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Mara & Dev Alvarez, with kids June (9) and Milo (6)',
  month: '2026-11',
  monthLabel: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing',      name: 'Housing',      color: '#1d6b43', icon: '🏠', budget: 1450 },
  { id: 'utilities',    name: 'Utilities',    color: '#2e86ab', icon: '💡', budget: 240 },
  { id: 'groceries',    name: 'Groceries',    color: '#6a994e', icon: '🛒', budget: 650 },
  { id: 'transport',    name: 'Transport',    color: '#5b5f97', icon: '🚗', budget: 320 },
  { id: 'dining',       name: 'Dining out',   color: '#d97706', icon: '🍽️', budget: 260 },
  { id: 'entertainment', name: 'Entertainment', color: '#9b5de5', icon: '🎬', budget: 200 },
  { id: 'health',       name: 'Health',       color: '#e07a5f', icon: '💊', budget: 220 },
  { id: 'kids',         name: 'Kids',         color: '#ef476f', icon: '🧒', budget: 240 },
  { id: 'household',    name: 'Household',    color: '#8a6d3b', icon: '🧺', budget: 120 },
  { id: 'clothing',     name: 'Clothing',     color: '#4a6fa5', icon: '👕', budget: 100 },
  { id: 'personal',     name: 'Personal',     color: '#7d8597', icon: '✂️', budget: 80 },
];

export const INCOME_SOURCES = [
  { id: 'salary',    name: 'Salary — Mara (nurse)',    amount: 3900, day: 1 },
  { id: 'freelance', name: 'Freelance design — Dev',   amount: 620,  day: 13 },
  { id: 'tutoring',  name: 'Tutoring — Dev',           amount: 300,  day: 20 },
];

// November 2026 transactions. type: 'expense' | 'income'. IDs stay stable
// so edits and deletes in localStorage can find them.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Salary — Mara (nurse)', category: 'income', amount: 3900, type: 'income' },
  { id: 't02', date: '2026-11-01', desc: 'Rent — Maple Court Apt 4B', category: 'housing', amount: 1450, type: 'expense' },
  { id: 't03', date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'groceries', amount: 142, type: 'expense' },
  { id: 't04', date: '2026-11-03', desc: 'Electric bill — City Power', category: 'utilities', amount: 118, type: 'expense' },
  { id: 't05', date: '2026-11-04', desc: 'Bus passes — Mara & Dev', category: 'transport', amount: 96, type: 'expense' },
  { id: 't06', date: '2026-11-05', desc: 'Pharmacy — Milo antibiotics', category: 'health', amount: 38, type: 'expense' },
  { id: 't07', date: '2026-11-06', desc: 'Dinner at Nonna’s', category: 'dining', amount: 56, type: 'expense' },
  { id: 't08', date: '2026-11-07', desc: 'GreenMart weekly shop', category: 'groceries', amount: 128, type: 'expense' },
  { id: 't09', date: '2026-11-08', desc: 'Streaming — movies + music', category: 'entertainment', amount: 32, type: 'expense' },
  { id: 't10', date: '2026-11-09', desc: 'Petrol — Shell station', category: 'transport', amount: 48, type: 'expense' },
  { id: 't11', date: '2026-11-10', desc: 'School supplies — June', category: 'kids', amount: 64, type: 'expense' },
  { id: 't12', date: '2026-11-11', desc: 'Internet — Fiber 200', category: 'utilities', amount: 65, type: 'expense' },
  { id: 't13', date: '2026-11-12', desc: 'Piano lessons — June (Nov)', category: 'kids', amount: 90, type: 'expense' },
  { id: 't14', date: '2026-11-13', desc: 'Freelance design — Dev', category: 'income', amount: 620, type: 'income' },
  { id: 't15', date: '2026-11-13', desc: 'GreenMart weekly shop', category: 'groceries', amount: 156, type: 'expense' },
  { id: 't16', date: '2026-11-14', desc: 'Dentist check-up — Dev', category: 'health', amount: 120, type: 'expense' },
  { id: 't17', date: '2026-11-15', desc: 'Movie night — family of four', category: 'entertainment', amount: 46, type: 'expense' },
  { id: 't18', date: '2026-11-16', desc: 'Car insurance — monthly', category: 'transport', amount: 112, type: 'expense' },
  { id: 't19', date: '2026-11-17', desc: 'Water bill', category: 'utilities', amount: 42, type: 'expense' },
  { id: 't20', date: '2026-11-18', desc: 'Takeaway — Thai Garden', category: 'dining', amount: 42, type: 'expense' },
  { id: 't21', date: '2026-11-19', desc: 'GreenMart weekly shop', category: 'groceries', amount: 98, type: 'expense' },
  { id: 't22', date: '2026-11-20', desc: 'Tutoring — Dev', category: 'income', amount: 300, type: 'income' },
  { id: 't23', date: '2026-11-20', desc: 'Kids’ clothes — winter set', category: 'kids', amount: 58, type: 'expense' },
  { id: 't24', date: '2026-11-21', desc: 'Concert tickets — local band', category: 'entertainment', amount: 85, type: 'expense' },
  { id: 't25', date: '2026-11-22', desc: 'Gym membership — Mara', category: 'health', amount: 45, type: 'expense' },
  { id: 't26', date: '2026-11-22', desc: 'Lunch — Corner Bistro', category: 'dining', amount: 38, type: 'expense' },
  { id: 't27', date: '2026-11-23', desc: 'Petrol — Shell station', category: 'transport', amount: 52, type: 'expense' },
  { id: 't28', date: '2026-11-24', desc: 'Cleaning supplies', category: 'household', amount: 54, type: 'expense' },
  { id: 't29', date: '2026-11-24', desc: 'GreenMart weekly shop', category: 'groceries', amount: 87, type: 'expense' },
  { id: 't30', date: '2026-11-25', desc: 'Haircut — Dev', category: 'personal', amount: 35, type: 'expense' },
  { id: 't31', date: '2026-11-25', desc: 'Books — June’s reading list', category: 'entertainment', amount: 28, type: 'expense' },
  { id: 't32', date: '2026-11-26', desc: 'Hardware store — faucet washer', category: 'household', amount: 37, type: 'expense' },
  { id: 't33', date: '2026-11-26', desc: 'Pizza night — Domino’s', category: 'dining', amount: 29, type: 'expense' },
  { id: 't34', date: '2026-11-26', desc: 'Winter jacket — Mara', category: 'clothing', amount: 74, type: 'expense' },
  { id: 't35', date: '2026-11-26', desc: 'Haircut — June', category: 'personal', amount: 22, type: 'expense' },
  { id: 't36', date: '2026-11-26', desc: 'Sushi dinner — anniversary', category: 'dining', amount: 64, type: 'expense' },
  // October 2026, for the Reports month picker and trend chart.
  { id: 'o01', date: '2026-10-01', desc: 'Salary — Mara (nurse)', category: 'income', amount: 3900, type: 'income' },
  { id: 'o02', date: '2026-10-01', desc: 'Rent — Maple Court Apt 4B', category: 'housing', amount: 1450, type: 'expense' },
  { id: 'o03', date: '2026-10-05', desc: 'GreenMart weekly shop', category: 'groceries', amount: 168, type: 'expense' },
  { id: 'o04', date: '2026-10-08', desc: 'Electric bill — City Power', category: 'utilities', amount: 131, type: 'expense' },
  { id: 'o05', date: '2026-10-12', desc: 'GreenMart weekly shop', category: 'groceries', amount: 121, type: 'expense' },
  { id: 'o06', date: '2026-10-14', desc: 'Freelance design — Dev', category: 'income', amount: 750, type: 'income' },
  { id: 'o07', date: '2026-10-15', desc: 'Car service — brake pads', category: 'transport', amount: 210, type: 'expense' },
  { id: 'o08', date: '2026-10-17', desc: 'Dinner — friends visiting', category: 'dining', amount: 88, type: 'expense' },
  { id: 'o09', date: '2026-10-19', desc: 'GreenMart weekly shop', category: 'groceries', amount: 144, type: 'expense' },
  { id: 'o10', date: '2026-10-21', desc: 'Tutoring — Dev', category: 'income', amount: 300, type: 'income' },
  { id: 'o11', date: '2026-10-22', desc: 'Halloween costumes — kids', category: 'kids', amount: 76, type: 'expense' },
  { id: 'o12', date: '2026-10-25', desc: 'GreenMart weekly shop', category: 'groceries', amount: 139, type: 'expense' },
  { id: 'o13', date: '2026-10-27', desc: 'New shoes — Milo', category: 'clothing', amount: 62, type: 'expense' },
  { id: 'o14', date: '2026-10-29', desc: 'Pharmacy — vitamins', category: 'health', amount: 44, type: 'expense' },
];

// Monthly totals before October, for the six-month trend chart.
export const MONTHLY_HISTORY = [
  { month: '2026-06', label: 'Jun', income: 4700, spending: 3240 },
  { month: '2026-07', label: 'Jul', income: 4700, spending: 3280 },
  { month: '2026-08', label: 'Aug', income: 4820, spending: 3510 },
  { month: '2026-09', label: 'Sep', income: 4820, spending: 3290 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Three months of essentials, for the unexpected.', target: 6000, saved: 4250, monthly: 400 },
  { id: 'g2', name: 'Family vacation — coast trip', note: 'A week by the sea next summer, June and Milo included.', target: 2400, saved: 1180, monthly: 150 },
  { id: 'g3', name: 'New car down payment', note: 'Replace the 2011 hatchback before it strands us again.', target: 8000, saved: 2900, monthly: 250 },
];

export const MONTH_LABELS = {
  '2026-06': 'June 2026', '2026-07': 'July 2026', '2026-08': 'August 2026',
  '2026-09': 'September 2026', '2026-10': 'October 2026', '2026-11': 'November 2026',
};
