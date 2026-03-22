import {
  AreaChart, Area, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import { Wallet, ArrowUpRight, ArrowDownLeft, CreditCard, TrendingUp } from 'lucide-react'
import { T, EXPENSE_CATS, MONTHS } from '../constants'
import { fmt } from '../hooks/useStorage'
import { Card, StatCard, SectionTitle, Empty } from '../components/ui'

export default function Dashboard({ expenses, incomes, emis, currency }) {
  const totalInc = incomes.reduce((s, i) => s + (+i.amount), 0)
  const totalExp = expenses.reduce((s, e) => s + (+e.amount), 0)
  const balance = totalInc - totalExp
  const emiDue = emis.filter(e => e.status === 'pending').reduce((s, e) => s + (+e.amount), 0)

  const now = new Date()
  const monthlyData = MONTHS.slice(0, now.getMonth() + 1).map((m, i) => ({
    month: m,
    income: incomes.filter(x => new Date(x.date).getMonth() === i).reduce((s, x) => s + (+x.amount), 0),
    expense: expenses.filter(x => new Date(x.date).getMonth() === i).reduce((s, x) => s + (+x.amount), 0),
  }))

  const catData = EXPENSE_CATS.map(c => ({
    name: c.label.split(' ')[0],
    value: expenses.filter(e => e.category === c.id).reduce((s, e) => s + (+e.amount), 0),
    color: c.color,
  })).filter(c => c.value > 0)
  const totalCatValue = catData.reduce((s, c) => s + c.value, 0)

  const recent = [
    ...expenses.map(e => ({ ...e, _type: 'expense' })),
    ...incomes.map(i => ({ ...i, _type: 'income' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)

  const savingsRate = totalInc > 0 ? ((totalInc - totalExp) / totalInc * 100).toFixed(1) : 0

  return (
    <div>
      <div className="animate-fadeUp" style={{ marginBottom: 26 }}>
        <h1 style={{ color: T.text, fontSize: 26, fontWeight: 800, letterSpacing: -0.7 }}>
          Financial Overview
        </h1>
        <p style={{ color: T.sub, fontSize: 14, marginTop: 5 }}>
          Track every rupee with clarity and intelligence
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 22 }}>
        <StatCard label="Net Balance" value={fmt(balance, currency)} sub={balance >= 0 ? '↑ You\'re in the green' : '↓ Negative balance'} color={balance >= 0 ? T.green : T.red} icon={Wallet} delay={0} />
        <StatCard label="Total Income" value={fmt(totalInc, currency)} sub="All time earnings" color={T.green} icon={ArrowUpRight} delay={.05} />
        <StatCard label="Total Expenses" value={fmt(totalExp, currency)} sub="All time spending" color={T.red} icon={ArrowDownLeft} delay={.10} />
        <StatCard label="EMI Pending" value={fmt(emiDue, currency)} sub={`${emis.filter(e => e.status === 'pending').length} installment(s)`} color={T.gold} icon={CreditCard} delay={.15} />
      </div>

      {/* Savings banner */}
      {totalInc > 0 && (
        <div className="animate-fadeUp stagger-3" style={{
          background: `linear-gradient(135deg, ${balance >= 0 ? T.green : T.red}12, transparent)`,
          border: `1px solid ${balance >= 0 ? T.green : T.red}30`,
          borderRadius: 14, padding: '14px 20px', marginBottom: 22,
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <TrendingUp size={20} color={balance >= 0 ? T.green : T.red} />
          <div>
            <span style={{ color: T.text, fontSize: 14, fontWeight: 600 }}>
              Savings Rate: {savingsRate}%
            </span>
            <span style={{ color: T.sub, fontSize: 13, marginLeft: 12 }}>
              {+savingsRate >= 20
                ? '🎉 Excellent! You\'re well above the 20% benchmark.'
                : +savingsRate > 0
                  ? '💡 Aim for 20%+ savings rate for financial security.'
                  : '⚠️ Your expenses match or exceed income. Cut back on non-essentials.'}
            </span>
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card style={{ padding: 22 }}>
          <SectionTitle>Income vs Expenses</SectionTitle>
          {monthlyData.some(d => d.income > 0 || d.expense > 0) ? (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.green} stopOpacity={.35} />
                    <stop offset="95%" stopColor={T.green} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.red} stopOpacity={.28} />
                    <stop offset="95%" stopColor={T.red} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11 }} />
                <YAxis stroke={T.muted} tick={{ fontSize: 11 }} width={55} tickFormatter={v => `${currency}${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                <Tooltip
                  contentStyle={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, fontSize: 12, color: T.text }}
                  itemStyle={{ color: T.text }}
                  labelStyle={{ color: T.sub }}
                  formatter={(v) => [fmt(v, currency), '']}
                />
                <Area type="monotone" dataKey="income" stroke={T.green} fill="url(#gInc)" strokeWidth={2.5} name="Income" dot={{ r: 3, fill: T.green }} />
                <Area type="monotone" dataKey="expense" stroke={T.red} fill="url(#gExp)" strokeWidth={2.5} name="Expenses" dot={{ r: 3, fill: T.red }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Empty icon="📈" title="No data yet" desc="Add income & expenses to see your financial trends" />
          )}
        </Card>

        <Card style={{ padding: 22 }}>
          <SectionTitle>Category Breakdown</SectionTitle>
          {catData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {catData.map((c, i) => <Cell key={i} fill={c.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, fontSize: 12, color: T.text }}
                    itemStyle={{ color: T.text }}
                    labelStyle={{ color: T.sub }}
                    formatter={(v, name) => {
                      const pct = totalCatValue > 0 ? ((v / totalCatValue) * 100).toFixed(1) : 0;
                      return [`${fmt(v, currency)} (${pct}%)`, name];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-full sm:flex-1">
                {catData.slice(0, 7).map((c, i) => {
                  const pct = totalCatValue > 0 ? ((c.value / totalCatValue) * 100).toFixed(1) : 0;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 9 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                      <span style={{ color: T.sub, fontSize: 12, flex: 1 }}>{c.name}</span>
                      <span style={{ color: T.text, fontSize: 11, fontWeight: 600 }}>{fmt(c.value, currency)} ({pct}%)</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <Empty icon="🥧" title="No expenses" desc="Add expenses to see your spending breakdown" />
          )}
        </Card>
      </div>

      {/* Recent transactions */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 22px 14px', borderBottom: `1px solid ${T.border}` }}>
          <SectionTitle>Recent Transactions</SectionTitle>
        </div>
        {recent.length === 0 ? (
          <Empty icon="💳" title="No transactions yet" desc="Add your first income or expense to start tracking!" />
        ) : (
          recent.map((t, i) => {
            const cat = t._type === 'expense' ? EXPENSE_CATS.find(c => c.id === t.category) : null
            return (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '13px 22px',
                  borderBottom: i < recent.length - 1 ? `1px solid ${T.border}` : 'none',
                  transition: 'background .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = T.card2}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 13,
                    background: t._type === 'expense' ? `${cat?.color || T.red}22` : `${T.green}22`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0,
                  }}>
                    {t._type === 'expense' ? (cat?.icon || '💰') : '💵'}
                  </div>
                  <div>
                    <p style={{ color: T.text, fontSize: 14, fontWeight: 500 }}>
                      {t.notes || cat?.label || (t._type === 'income' ? 'Income' : 'Expense')}
                    </p>
                    <p style={{ color: T.muted, fontSize: 12, marginTop: 2 }}>
                      {t.date} · {t._type === 'expense' ? cat?.label : 'Income'}
                    </p>
                  </div>
                </div>
                <span style={{ color: t._type === 'expense' ? T.red : T.green, fontWeight: 700, fontSize: 15 }}>
                  {t._type === 'expense' ? '-' : '+'}{fmt(t.amount, currency)}
                </span>
              </div>
            )
          })
        )}
      </Card>
    </div>
  )
}
