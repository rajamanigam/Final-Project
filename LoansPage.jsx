import { useState } from 'react'
import { Plus, Trash2, CheckCircle, TrendingDown } from 'lucide-react'
import { T } from '../constants'
import { fmt, uid, today } from '../hooks/useStorage'
import { Card, Modal, Field, Btn, PageHeader, Empty, ProgressBar } from '../components/ui'

export default function LoansPage({ loans, setLoans, currency }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: '', totalAmount: '', paidAmount: '0', emiAmount: '', dueDate: '', description: '',
  })

  const save = () => {
    if (!form.name || !form.totalAmount) return
    setLoans(p => [...p, { id: uid(), ...form, paidAmount: +(form.paidAmount) || 0 }])
    setOpen(false)
    setForm({ name: '', totalAmount: '', paidAmount: '0', emiAmount: '', dueDate: '', description: '' })
  }

  const addPayment = id => setLoans(p => p.map(l => {
    if (l.id !== id || !l.emiAmount) return l
    return { ...l, paidAmount: Math.min(+l.totalAmount, (+l.paidAmount || 0) + (+l.emiAmount)) }
  }))

  const del = id => {
    if (window.confirm('Delete this loan?')) setLoans(p => p.filter(l => l.id !== id))
  }

  const totalBorrowed = loans.reduce((s, l) => s + (+l.totalAmount || 0), 0)
  const totalPaid = loans.reduce((s, l) => s + (+l.paidAmount || 0), 0)
  const totalRemaining = totalBorrowed - totalPaid

  return (
    <div>
      <PageHeader
        title="Loan Tracker"
        subtitle={`${loans.length} loan(s) · Remaining: ${fmt(totalRemaining, currency)}`}
        action={<Btn onClick={() => setOpen(true)}><Plus size={16} />Add Loan</Btn>}
      />

      {loans.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total Borrowed', value: fmt(totalBorrowed, currency), color: T.text },
            { label: 'Total Paid', value: fmt(totalPaid, currency), color: T.green },
            { label: 'Outstanding', value: fmt(totalRemaining, currency), color: T.red },
          ].map(s => (
            <div key={s.label} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: '14px 18px' }}>
              <p style={{ color: T.muted, fontSize: 12, marginBottom: 6 }}>{s.label}</p>
              <p style={{ color: s.color, fontSize: 18, fontWeight: 800 }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gap: 18 }}>
        {loans.length === 0 ? (
          <Card><Empty icon="🏦" title="No loans tracked" desc="Add your home loan, personal loan, or any credit to monitor repayment progress" /></Card>
        ) : (
          loans.map(l => {
            const paid = +l.paidAmount || 0
            const total = +l.totalAmount || 1
            const remaining = Math.max(0, total - paid)
            const pct = Math.min(100, (paid / total) * 100)
            const done = remaining === 0

            return (
              <Card key={l.id} style={{ padding: 24 }} glow={done ? `${T.green}50` : T.border}>
                <div className="flex flex-col sm:flex-row justify-between items-start mb-5 gap-3">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                      <h3 style={{ color: T.text, fontSize: 17, fontWeight: 700 }}>{l.name}</h3>
                      {done && <span style={{ background: `${T.green}22`, color: T.green, fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 10, border: `1px solid ${T.green}35` }}>✓ Cleared!</span>}
                    </div>
                    {l.description && <p style={{ color: T.muted, fontSize: 13 }}>{l.description}</p>}
                  </div>
                  <button
                    onClick={() => del(l.id)}
                    style={{ background: `${T.red}12`, border: `1px solid ${T.red}25`, borderRadius: 8, cursor: 'pointer', color: T.red, padding: 8, display: 'flex', alignItems: 'center' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {/* Amounts grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                  {[
                    ['Total Loan', total, T.text],
                    ['Paid', paid, T.green],
                    ['Remaining', remaining, done ? T.green : T.red],
                  ].map(([lbl, val, col]) => (
                    <div key={lbl}>
                      <p style={{ color: T.muted, fontSize: 11, marginBottom: 5, textTransform: 'uppercase', letterSpacing: .5 }}>{lbl}</p>
                      <p style={{ color: col, fontSize: 17, fontWeight: 800 }}>{fmt(val, currency)}</p>
                    </div>
                  ))}
                </div>

                {/* Progress */}
                <div style={{ marginBottom: 8 }}>
                  <ProgressBar value={paid} max={total} color={done ? T.green : T.primary} height={10} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
                  <span style={{ color: T.muted, fontSize: 12 }}>{pct.toFixed(1)}% repaid</span>
                  {l.dueDate && <span style={{ color: T.muted, fontSize: 12 }}>📅 Next: {l.dueDate}</span>}
                </div>

                {/* Actions */}
                {!done && l.emiAmount && (
                  <button
                    onClick={() => addPayment(l.id)}
                    style={{
                      width: '100%', padding: '10px 0', borderRadius: 10, fontSize: 14, fontWeight: 600,
                      cursor: 'pointer', background: `${T.primary}12`, color: T.primary,
                      border: `1.5px solid ${T.primary}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}
                  >
                    <CheckCircle size={15} />
                    Record EMI Payment ({fmt(l.emiAmount, currency)})
                  </button>
                )}
                {done && (
                  <div style={{ textAlign: 'center', color: T.green, fontSize: 14, fontWeight: 600 }}>
                    🎉 Congratulations! Loan fully repaid!
                  </div>
                )}
              </Card>
            )
          })
        )}
      </div>

      {open && (
        <Modal title="Add Loan" onClose={() => setOpen(false)} wide>
          <Field label="Loan Name" placeholder="e.g. HDFC Home Loan, Axis Car Loan" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          <Field label="Total Loan Amount" type="number" placeholder="0.00" value={form.totalAmount} onChange={e => setForm(p => ({ ...p, totalAmount: e.target.value }))} />
          <Field label="Already Paid Amount" type="number" placeholder="0.00 (if any)" value={form.paidAmount} onChange={e => setForm(p => ({ ...p, paidAmount: e.target.value }))} />
          <Field label="Monthly EMI Amount" type="number" placeholder="0.00" value={form.emiAmount} onChange={e => setForm(p => ({ ...p, emiAmount: e.target.value }))} hint="Used for 'Record EMI Payment' button" />
          <Field label="Next Due Date" type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
          <Field label="Notes" placeholder="Bank name, interest rate, tenure..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          <div className="flex flex-col sm:flex-row gap-2 mt-2">
            <Btn onClick={save} style={{ flex: 1 }} disabled={!form.name || !form.totalAmount}><CheckCircle size={15} />Add Loan</Btn>
            <Btn variant="ghost" onClick={() => setOpen(false)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
