import { T, EXPENSE_CATS } from '../constants'
import { fmt } from '../hooks/useStorage'
import { Card, StatCard, PageHeader, ProgressBar, Empty } from '../components/ui'
import { Target, Activity, TrendingUp, AlertCircle, CheckCircle, Zap } from 'lucide-react'

export default function InsightsPage({ expenses, incomes, emis, currency }) {
  const totalInc = incomes.reduce((s, i) => s + (+i.amount), 0)
  const totalExp = expenses.reduce((s, e) => s + (+e.amount), 0)
  const balance  = totalInc - totalExp
  const savRate  = totalInc > 0 ? ((totalInc - totalExp) / totalInc * 100) : 0

  const catTotals = EXPENSE_CATS.map(c => {
    const t = expenses.filter(e => e.category === c.id).reduce((s, e) => s + (+e.amount), 0)
    return { ...c, total: t, pct: totalExp > 0 ? (t / totalExp * 100) : 0 }
  }).filter(c => c.total > 0).sort((a, b) => b.total - a.total)

  const avgMonthly = totalExp / Math.max(1, new Date().getMonth() + 1)

  // Generate smart insight cards
  const insights = []

  if (!totalInc && !totalExp) {
    insights.push({ type: 'info', icon: '🚀', title: 'Get Started', desc: 'Add your income and expenses to unlock AI-driven financial insights tailored to your spending habits.' })
  } else {
    if (totalExp > totalInc) {
      insights.push({ type: 'danger', icon: '🚨', title: 'Overspending Alert', desc: `You've spent ${fmt(totalExp - totalInc, currency)} more than your total income. Immediate action needed — review your top spending categories.` })
    }
    if (savRate >= 30) {
      insights.push({ type: 'success', icon: '🏆', title: 'Outstanding Savings Rate!', desc: `You're saving ${savRate.toFixed(1)}% of income — top 10% of savers! Consider investing the surplus in mutual funds or SIP.` })
    } else if (savRate >= 20) {
      insights.push({ type: 'success', icon: '🎉', title: 'Great Savings Rate!', desc: `${savRate.toFixed(1)}% savings rate is above the 20% benchmark. Keep it up and consider diversifying into investments.` })
    } else if (savRate > 0 && savRate < 20) {
      insights.push({ type: 'warn', icon: '💡', title: 'Boost Your Savings', desc: `You're saving ${savRate.toFixed(1)}% of income. Target 20%+ for a strong financial cushion. Try the 50-30-20 rule.` })
    }

    if (catTotals[0]) {
      const top = catTotals[0]
      insights.push({
        type: top.pct > 40 ? 'warn' : 'info',
        icon: top.icon,
        title: `Top Spend: ${top.label}`,
        desc: `${top.pct.toFixed(0)}% of your expenses (${fmt(top.total, currency)}) go to ${top.label}. ${top.pct > 40 ? 'This is quite high — consider setting a monthly budget cap.' : 'This seems reasonable, but monitor it monthly.'}`,
      })
    }

    if (catTotals.find(c => c.id === 'subscriptions' && c.pct > 10)) {
      insights.push({ type: 'warn', icon: '📱', title: 'Subscription Overload', desc: `Subscriptions are consuming ${catTotals.find(c => c.id === 'subscriptions').pct.toFixed(0)}% of expenses. Audit your active subscriptions — cancel ones you rarely use.` })
    }

    if (catTotals.find(c => c.id === 'food' && c.pct > 35)) {
      insights.push({ type: 'warn', icon: '🍔', title: 'High Food Spending', desc: `Food & dining is ${catTotals.find(c => c.id === 'food').pct.toFixed(0)}% of expenses. Try meal prepping or cooking at home to reduce this by 20-30%.` })
    }

    const pendingEMI = emis.filter(e => e.status === 'pending')
    if (pendingEMI.length > 0) {
      insights.push({ type: 'warn', icon: '💳', title: `${pendingEMI.length} Pending EMI(s)`, desc: `Don't miss EMI payments — late fees and credit score damage are costly. Mark as paid once done.` })
    }

    if (catTotals.find(c => c.id === 'entertainment' && c.pct > 15)) {
      insights.push({ type: 'info', icon: '🎬', title: 'Entertainment Budget', desc: `You're spending ${catTotals.find(c => c.id === 'entertainment').pct.toFixed(0)}% on entertainment. Consider allocating a fixed monthly entertainment budget.` })
    }

    insights.push({
      type: 'info', icon: '📅',
      title: 'Monthly Forecast',
      desc: `Based on current trends, you're on track to spend ~${fmt(avgMonthly * 12, currency)} this year. ${savRate > 20 ? 'Great trajectory!' : 'Review non-essential spending to improve this.'}`,
    })
  }

  const colors = { success: T.green, warn: T.gold, danger: T.red, info: T.blue }
  const bgColors = { success: `${T.green}10`, warn: `${T.gold}10`, danger: `${T.red}10`, info: `${T.blue}10` }

  return (
    <div>
      <PageHeader title="AI Insights" subtitle="Smart analysis of your spending patterns & financial health" />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard label="Savings Rate"     value={`${savRate.toFixed(1)}%`}  sub="Of income saved"    color={savRate >= 20 ? T.green : T.gold}  icon={Target}    delay={0}   />
        <StatCard label="Monthly Avg Spend" value={fmt(avgMonthly, currency)} sub="This year average"  color={T.blue}                            icon={Activity}  delay={.05} />
        <StatCard label="Top Category"     value={catTotals[0]?.icon + ' ' + (catTotals[0]?.label.split(' ')[0] || 'N/A')} sub={catTotals[0] ? `${catTotals[0].pct.toFixed(0)}% of spend` : 'No data'} color={catTotals[0]?.color || T.muted} icon={TrendingUp} delay={.10} />
        <StatCard label="Insight Score"    value={savRate >= 20 ? '🟢 Good' : savRate > 0 ? '🟡 Fair' : '🔴 Start'} sub="Financial health"  color={savRate >= 20 ? T.green : savRate > 0 ? T.gold : T.red} icon={Zap} delay={.15} />
      </div>

      {/* Insights */}
      <div style={{ display: 'grid', gap: 12, marginBottom: 26 }}>
        <h3 style={{ color: T.sub, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Smart Recommendations</h3>
        {insights.map((ins, i) => (
          <div
            key={i}
            className="animate-fadeUp"
            style={{
              animationDelay: `${i * .05}s`,
              background: bgColors[ins.type],
              border: `1px solid ${colors[ins.type]}30`,
              borderLeft: `4px solid ${colors[ins.type]}`,
              borderRadius: 13,
              padding: '16px 20px',
              display: 'flex',
              gap: 14,
              alignItems: 'flex-start',
            }}
          >
            <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>{ins.icon}</span>
            <div>
              <h4 style={{ color: T.text, fontWeight: 700, fontSize: 14, marginBottom: 5 }}>{ins.title}</h4>
              <p style={{ color: T.sub, fontSize: 13, lineHeight: 1.65 }}>{ins.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Spending breakdown */}
      {catTotals.length > 0 && (
        <Card style={{ padding: 24 }}>
          <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Spending Breakdown</h3>
          {catTotals.map((c, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                <span style={{ color: T.sub, fontSize: 14 }}>{c.icon} {c.label}</span>
                <span style={{ color: T.text, fontSize: 14, fontWeight: 600 }}>
                  {fmt(c.total, currency)} <span style={{ color: T.muted, fontSize: 12 }}>({c.pct.toFixed(0)}%)</span>
                </span>
              </div>
              <ProgressBar value={c.total} max={totalExp} color={c.color} height={7} />
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
