import { useState, useEffect } from 'react'

const STORAGE_KEY = 'financeai_v1'

const defaultState = {
  user:           null,
  isLoggedIn:     false,
  currency:       '₹',
  geminiKey:      '',
  expenses:       [],
  incomes:        [],
  emis:           [],
  loans:          [],
  events:         [],
  familyMembers:  [],
  familyExpenses: [],   // { id, memberId, amount, category, date, notes }
  notifications:  [],
}

export function useAppStorage() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return { ...defaultState, ...JSON.parse(saved) }
    } catch (e) { /* ignore */ }
    return defaultState
  })

  // Persist whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) { /* ignore */ }
  }, [state])

  const update = (key, value) =>
    setState(prev => ({ ...prev, [key]: value }))

  const updateFn = (key, fn) =>
    setState(prev => ({ ...prev, [key]: fn(prev[key]) }))

  return { state, update, updateFn }
}

// ─── uid helper ──────────────────────────────────────────────────────────────
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2)

// ─── today helper ─────────────────────────────────────────────────────────────
export const today = () => new Date().toISOString().split('T')[0]

// ─── format currency ──────────────────────────────────────────────────────────
export const fmt = (n, symbol = '₹') =>
  `${symbol}${(+n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
