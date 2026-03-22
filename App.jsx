import { useState } from 'react'
import { useAppStorage } from './hooks/useStorage'

import AuthPage      from './pages/AuthPage'
import Dashboard     from './pages/Dashboard'
import ExpensesPage  from './pages/ExpensesPage'
import IncomePage    from './pages/IncomePage'
import EMIPage       from './pages/EMIPage'
import LoansPage     from './pages/LoansPage'
import InsightsPage  from './pages/InsightsPage'
import CalendarPage  from './pages/CalendarPage'
import FamilyPage    from './pages/FamilyPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ChatPage      from './pages/ChatPage'
import SettingsPage  from './pages/SettingsPage'
import Sidebar       from './components/Sidebar'

export default function App() {
  const { state, update, updateFn } = useAppStorage()
  const [page, setPage]         = useState('dashboard')
  const [collapsed, setCollapsed] = useState(false)

  const {
    isLoggedIn, user, currency,
    expenses, incomes, emis, loans, events, familyMembers, familyExpenses,
  } = state

  if (!isLoggedIn) {
    return (
      <AuthPage
        onLogin={u => {
          update('user', u)
          update('currency', u.currency || '₹')
          update('isLoggedIn', true)
        }}
      />
    )
  }

  const pendingEMI  = emis.filter(e => e.status === 'pending').length
  const pendingLoans = loans.filter(l => (+l.totalAmount || 0) > (+l.paidAmount || 0)).length

  const pageProps = {
    expenses, incomes, emis, loans, events, familyMembers, familyExpenses,
    currency,
    user,
    setExpenses:       v => updateFn('expenses',       typeof v === 'function' ? v : () => v),
    setIncomes:        v => updateFn('incomes',         typeof v === 'function' ? v : () => v),
    setEmis:           v => updateFn('emis',            typeof v === 'function' ? v : () => v),
    setLoans:          v => updateFn('loans',           typeof v === 'function' ? v : () => v),
    setEvents:         v => updateFn('events',          typeof v === 'function' ? v : () => v),
    setFamilyMembers:  v => updateFn('familyMembers',   typeof v === 'function' ? v : () => v),
    setFamilyExpenses: v => updateFn('familyExpenses',  typeof v === 'function' ? v : () => v),
    setUser:           v => updateFn('user',            typeof v === 'function' ? v : () => v),
    setCurrency:       v => update('currency', v),
  }

  const pages = {
    dashboard: <Dashboard  {...pageProps} />,
    expenses:  <ExpensesPage {...pageProps} />,
    income:    <IncomePage   {...pageProps} />,
    emi:       <EMIPage      {...pageProps} />,
    loans:     <LoansPage    {...pageProps} />,
    insights:  <InsightsPage {...pageProps} />,
    calendar:  <CalendarPage {...pageProps} />,
    family:    <FamilyPage   {...pageProps} />,
    analytics: <AnalyticsPage {...pageProps} />,
    chat:      <ChatPage     {...pageProps} />,
    settings:  <SettingsPage {...pageProps} />,
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060b14' }}>
      <Sidebar
        page={page}
        setPage={p => { setPage(p); window.scrollTo(0, 0) }}
        user={user}
        onLogout={() => update('isLoggedIn', false)}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        pendingEMI={pendingEMI}
        pendingLoans={pendingLoans}
      />

      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '30px 28px',
          minWidth: 0,
        }}
      >
        <div
          key={page}
          className="animate-fadeUp"
          style={{ maxWidth: 1100, margin: '0 auto' }}
        >
          {pages[page] || <Dashboard {...pageProps} />}
        </div>
      </main>
    </div>
  )
}
