import { useState } from 'react'
import { Plus, Edit, Trash2, CheckCircle, RefreshCw } from 'lucide-react'
import { T, INCOME_CATS } from '../constants'
import { fmt, uid, today } from '../hooks/useStorage'
import { Card, Modal, Field, Select, Btn, Toggle, PageHeader, Empty } from '../components/ui'

export default function IncomePage({ incomes, setIncomes, currency }) {
  const [open, setOpen]   = useState(false)
  const [edit, setEdit]   = useState(null)
  const [form, setForm]   = useState({ amount: '', category: 'salary', date: today(), notes: '', recurring: false })

  const openAdd = () => {
    setEdit(null)
    setForm({ amount: '', category: 'salary', date: today(), notes: '', recurring: false })
    setOpen(true)
  }
  const openEdit = item => {
    setEdit(item)
    setForm({ amount: item.amount, category: item.category, date: item.date, notes: item.notes, recurring: item.recurring })
    setOpen(true)
  }
  const save = () => {
    if (!form.amount || +form.amount <= 0) return
    edit
      ? setIncomes(p => p.map(i => i.id === edit.id ? { ...i, ...form } : i))
      : setIncomes(p => [...p, { id: uid(), ...form }])
    setOpen(false)
  }
  const del = id => {
    if (window.confirm('Delete this income record?')) setIncomes(p => p.filter(i => i.id !== id))
  }

  const total = incomes.reduce((s, i) => s + (+i.amount), 0)
  const sorted = [...incomes].sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <div>
      <PageHeader
        title="Income"
        subtitle={`${incomes.length} records · Total: ${fmt(total, currency)}`}
        action={<Btn onClick={openAdd}><Plus size={16} />Add Income</Btn>}
      />

      {/* Category totals row */}
      {incomes.length > 0 && (
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', marginBottom: 20, paddingBottom: 4 }}>
          {INCOME_CATS.map(c => {
            const t = incomes.filter(i => i.category === c.id).reduce((s, i) => s + (+i.amount), 0)
            if (!t) return null
            return (
              <div key={c.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: '12px 18px', flexShrink: 0 }}>
                <p style={{ color: T.muted, fontSize: 12, marginBottom: 4 }}>{c.icon} {c.label}</p>
                <p style={{ color: T.green, fontWeight: 700, fontSize: 15 }}>{fmt(t, currency)}</p>
              </div>
            )
          })}
        </div>
      )}

      <Card style={{ overflow: 'hidden' }}>
        {sorted.length === 0 ? (
          <Empty icon="💵" title="No income recorded" desc="Add your salary, freelance, or other income sources to get started!" />
        ) : (
          sorted.map((inc, i) => {
            const cat = INCOME_CATS.find(c => c.id === inc.category)
            return (
              <div
                key={inc.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '13px 20px',
                  borderBottom: i < sorted.length - 1 ? `1px solid ${T.border}` : 'none',
                  transition: 'background .12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = T.card2}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 13,
                    background: `${cat?.color || T.green}22`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 19, flexShrink: 0, border: `1px solid ${cat?.color || T.green}30`,
                  }}>
                    {cat?.icon || '💰'}
                  </div>
                  <div>
                    <p style={{ color: T.text, fontWeight: 500, fontSize: 14 }}>
                      {inc.notes || cat?.label || 'Income'}
                      {inc.recurring && (
                        <span style={{ marginLeft: 8, color: T.blue, fontSize: 11 }}>
                          <RefreshCw size={10} style={{ display: 'inline', marginRight: 3 }} />
                          Recurring
                        </span>
                      )}
                    </p>
                    <p style={{ color: T.muted, fontSize: 12, marginTop: 2 }}>
                      {inc.date}
                      <span style={{ display: 'inline-block', width: 3, height: 3, borderRadius: '50%', background: T.muted, margin: '0 6px', verticalAlign: 'middle' }} />
                      {cat?.label}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: T.green, fontWeight: 700, fontSize: 15, minWidth: 80, textAlign: 'right' }}>
                    +{fmt(inc.amount, currency)}
                  </span>
                  <button
                    onClick={() => openEdit(inc)}
                    style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, cursor: 'pointer', color: T.sub, padding: 7, display: 'flex', alignItems: 'center' }}
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    onClick={() => del(inc.id)}
                    style={{ background: `${T.red}15`, border: `1px solid ${T.red}30`, borderRadius: 8, cursor: 'pointer', color: T.red, padding: 7, display: 'flex', alignItems: 'center' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </Card>

      {open && (
        <Modal title={edit ? 'Edit Income' : 'Add Income'} onClose={() => setOpen(false)}>
          <Field
            label="Amount"
            type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
          />
          <Select
            label="Category"
            value={form.category}
            onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
            options={INCOME_CATS.map(c => ({ value: c.id, label: `${c.icon} ${c.label}` }))}
          />
          <Field
            label="Date"
            type="date"
            value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
          />
          <Field
            label="Notes (optional)"
            placeholder="Source description"
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
          />
          <Toggle
            checked={form.recurring}
            onChange={v => setForm(p => ({ ...p, recurring: v }))}
            label="Recurring income (monthly)"
          />
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <Btn onClick={save} style={{ flex: 1 }} disabled={!form.amount || +form.amount <= 0}>
              <CheckCircle size={15} />{edit ? 'Update' : 'Add Income'}
            </Btn>
            <Btn variant="ghost" onClick={() => setOpen(false)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
