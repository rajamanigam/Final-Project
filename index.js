// ─── Colors / Theme ──────────────────────────────────────────────────────────
export const T = {
  bg:       '#060b14',
  surface:  '#0c1422',
  card:     '#101d2e',
  card2:    '#162338',
  border:   '#1c2d42',
  borderLt: '#243550',
  primary:  '#00e5b0',
  primaryD: 'rgba(0,229,176,0.10)',
  accent:   '#7c6af0',
  gold:     '#f59e0b',
  red:      '#f43f5e',
  green:    '#10b981',
  blue:     '#38bdf8',
  text:     '#e2e8f0',
  sub:      '#94a3b8',
  muted:    '#475569',
}

// ─── Expense Categories ───────────────────────────────────────────────────────
export const EXPENSE_CATS = [
  { id: 'food',          label: 'Food & Dining',    color: '#f97316', icon: '🍔' },
  { id: 'transport',     label: 'Transport',         color: '#06b6d4', icon: '🚗' },
  { id: 'shopping',      label: 'Shopping',          color: '#a78bfa', icon: '🛍️' },
  { id: 'bills',         label: 'Bills & Utilities', color: '#fbbf24', icon: '⚡' },
  { id: 'health',        label: 'Health & Medical',  color: '#f43f5e', icon: '💊' },
  { id: 'entertainment', label: 'Entertainment',     color: '#60a5fa', icon: '🎬' },
  { id: 'education',     label: 'Education',         color: '#34d399', icon: '📚' },
  { id: 'home',          label: 'Home & Rent',       color: '#fb923c', icon: '🏠' },
  { id: 'subscriptions', label: 'Subscriptions',     color: '#c084fc', icon: '📱' },
  { id: 'travel',        label: 'Travel',            color: '#4ade80', icon: '✈️' },
  { id: 'fitness',       label: 'Fitness',           color: '#f472b6', icon: '🏋️' },
  { id: 'other',         label: 'Other',             color: '#94a3b8', icon: '💰' },
]

// ─── Income Categories ────────────────────────────────────────────────────────
export const INCOME_CATS = [
  { id: 'salary',     label: 'Salary',     icon: '💼', color: '#10b981' },
  { id: 'freelance',  label: 'Freelance',  icon: '💻', color: '#38bdf8' },
  { id: 'business',   label: 'Business',   icon: '🏢', color: '#a78bfa' },
  { id: 'investment', label: 'Investment', icon: '📈', color: '#f59e0b' },
  { id: 'rental',     label: 'Rental',     icon: '🏡', color: '#fb923c' },
  { id: 'gift',       label: 'Gift',       icon: '🎁', color: '#f472b6' },
  { id: 'other',      label: 'Other',      icon: '💰', color: '#94a3b8' },
]

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard',    icon: 'LayoutDashboard' },
  { id: 'expenses',  label: 'Expenses',     icon: 'ArrowDownLeft'   },
  { id: 'income',    label: 'Income',       icon: 'ArrowUpRight'    },
  { id: 'emi',       label: 'EMI Tracker',  icon: 'CreditCard'      },
  { id: 'loans',     label: 'Loans',        icon: 'PiggyBank'       },
  { id: 'insights',  label: 'AI Insights',  icon: 'Zap'             },
  { id: 'calendar',  label: 'Calendar',     icon: 'Calendar'        },
  { id: 'family',    label: 'Family',       icon: 'Users'           },
  { id: 'analytics', label: 'Analytics',    icon: 'BarChart3'       },
  { id: 'chat',      label: 'AI Assistant', icon: 'MessageSquare'   },
  { id: 'settings',  label: 'Settings',     icon: 'Settings'        },
]

// ─── Currencies ───────────────────────────────────────────────────────────────
export const CURRENCIES = [
  { symbol: '₹', name: 'Indian Rupee',  code: 'INR' },
  { symbol: '$', name: 'US Dollar',     code: 'USD' },
  { symbol: '€', name: 'Euro',          code: 'EUR' },
  { symbol: '£', name: 'British Pound', code: 'GBP' },
  { symbol: '¥', name: 'Japanese Yen',  code: 'JPY' },
  { symbol: '৳', name: 'Bangladeshi',   code: 'BDT' },
  { symbol: 'د.إ', name: 'UAE Dirham',  code: 'AED' },
]

// ─── Countries ────────────────────────────────────────────────────────────────
export const COUNTRIES = [
  'India','United States','United Kingdom','UAE','Singapore',
  'Australia','Germany','Canada','France','Japan','Bangladesh',
]

// ─── Months ───────────────────────────────────────────────────────────────────
export const MONTHS = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec',
]

// ─── Member Emojis ────────────────────────────────────────────────────────────
export const AVATARS = ['👤','👨','👩','👦','👧','👴','👵','🧑','👨‍💼','👩‍💼','🧒','👶','🧓','🧔','👱']
