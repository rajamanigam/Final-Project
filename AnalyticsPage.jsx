import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { T, EXPENSE_CATS, INCOME_CATS, MONTHS } from '../constants'
import { fmt } from '../hooks/useStorage'
import { Card, PageHeader, Empty } from '../components/ui'
import { Download } from 'lucide-react'
import { Btn } from '../components/ui'

export default function AnalyticsPage({ expenses, incomes, currency }) {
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
    icon: c.icon,
  })).filter(c => c.value > 0).sort((a, b) => b.value - a.value)
  const totalCatValue = catData.reduce((s, c) => s + c.value, 0)

  const lineData = monthlyData.map(d => ({
    ...d,
    savings: Math.max(0, d.income - d.expense),
    balance: d.income - d.expense,
  }))

  const exportCSV = () => {
    const rows = [
      ['Date', 'Type', 'Category', 'Amount', 'Notes'],
      ...expenses.map(e => [e.date, 'Expense', EXPENSE_CATS.find(c => c.id === e.category)?.label || e.category, e.amount, e.notes || '']),
      ...incomes.map(i => [i.date, 'Income', INCOME_CATS.find(c => c.id === i.category)?.label || i.category, i.amount, i.notes || '']),
    ]
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'financeai_data.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const hasData = expenses.length > 0 || incomes.length > 0

  const ttStyle = { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, fontSize: 12, color: T.text }

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Visual deep-dive into your financial data"
        action={hasData && <Btn variant="ghost" onClick={exportCSV}><Download size={15} />Export CSV</Btn>}
      />

      {!hasData ? (
        <Card><Empty icon="📊" title="No data to analyze" desc="Add income and expenses to generate beautiful charts and analytics!" /></Card>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>

          {/* Monthly bar chart */}
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Monthly Income vs Expenses</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData} barGap={3} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11 }} />
                <YAxis stroke={T.muted} tick={{ fontSize: 11 }} width={60} tickFormatter={v => `${currency}${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                <Tooltip contentStyle={ttStyle} itemStyle={{ color: T.text }} labelStyle={{ color: T.sub }} formatter={(v, n) => [fmt(v, currency), n]} />
                <Legend wrapperStyle={{ color: T.sub, fontSize: 12 }} />
                <Bar dataKey="income" name="Income" fill={T.green} radius={[5, 5, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill={T.red} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Savings line */}
          <Card style={{ padding: 24 }}>
            <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Savings Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11 }} />
                <YAxis stroke={T.muted} tick={{ fontSize: 11 }} width={60} tickFormatter={v => `${currency}${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                <Tooltip contentStyle={ttStyle} itemStyle={{ color: T.text }} labelStyle={{ color: T.sub }} formatter={(v, n) => [fmt(v, currency), n]} />
                <Legend wrapperStyle={{ color: T.sub, fontSize: 12 }} />
                <Line type="monotone" dataKey="savings" name="Savings" stroke={T.primary} strokeWidth={2.5} dot={{ r: 4, fill: T.primary }} />
                <Line type="monotone" dataKey="balance" name="Balance" stroke={T.accent} strokeWidth={2} dot={{ r: 3, fill: T.accent }} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Pie + bar side by side */}
          {catData.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Card style={{ padding: 24 }}>
                <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Category Distribution</h3>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={catData} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value">
                        {catData.map((c, i) => <Cell key={i} fill={c.color} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={ttStyle}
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
                    {catData.slice(0, 8).map((c, i) => {
                      const pct = totalCatValue > 0 ? ((c.value / totalCatValue) * 100).toFixed(1) : 0;
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                          <div style={{ width: 10, height: 10, borderRadius: 3, background: c.color, flexShrink: 0 }} />
                          <span style={{ color: T.sub, fontSize: 12, flex: 1 }}>{c.icon} {c.name}</span>
                          <span style={{ color: T.text, fontSize: 11, fontWeight: 700 }}>{fmt(c.value, currency)} ({pct}%)</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </Card>

              <Card style={{ padding: 24 }}>
                <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Top Categories</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={catData.slice(0, 6)} layout="vertical" barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
                    <XAxis type="number" stroke={T.muted} tick={{ fontSize: 10 }} tickFormatter={v => `${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                    <YAxis type="category" dataKey="name" stroke={T.muted} tick={{ fontSize: 11 }} width={60} />
                    <Tooltip contentStyle={ttStyle} itemStyle={{ color: T.text }} labelStyle={{ color: T.sub }} formatter={v => [fmt(v, currency), 'Amount']} />
                    <Bar dataKey="value" name="Amount" radius={[0, 5, 5, 0]}>
                      {catData.slice(0, 6).map((c, i) => <Cell key={i} fill={c.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
