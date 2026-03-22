import { useState } from 'react'
import { Plus, Edit, Trash2, CheckCircle, Search } from 'lucide-react'
import { T, EXPENSE_CATS } from '../constants'
import { fmt, uid, today } from '../hooks/useStorage'
import { Card, Modal, Field, Select, Btn, PageHeader, Empty, Badge } from '../components/ui'

export default function ExpensesPage({ expenses, setExpenses, currency }) {
  const [open, setOpen]     = useState(false)
  const [edit, setEdit]     = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [form, setForm]     = useState({ amount: '', category: 'food', date: today(), notes: '' })

  const openAdd = () => {
    setEdit(null)
    setForm({ amount: '', category: 'food', date: today(), notes: '' })
    setOpen(true)
  }
  const openEdit = item => {
    setEdit(item)
    setForm({ amount: item.amount, category: item.category, date: item.date, notes: item.notes })
    setOpen(true)
  }
  const save = () => {
    if (!form.amount || +form.amount <= 0) return
    edit
      ? setExpenses(p => p.map(e => e.id === edit.id ? { ...e, ...form } : e))
      : setExpenses(p => [...p, { id: uid(), ...form }])
    setOpen(false)
  }
  const del = id => {
    if (window.confirm('Delete this expense?')) setExpenses(p => p.filter(e => e.id !== id))
  }

  const filtered = expenses
    .filter(e => filter === 'all' || e.category === filter)
    .filter(e => !search || e.notes?.toLowerCase().includes(search.toLowerCase()) || EXPENSE_CATS.find(c => c.id === e.category)?.label.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const total = filtered.reduce((s, e) => s + (+e.amount), 0)

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle={`${filtered.length} records · Total: ${fmt(total, currency)}`}
        action={<Btn onClick={openAdd}><Plus size={16} />Add Expense</Btn>}
      />

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 14, paddingBottom: 4 }}>
        {[{ id: 'all', label: 'All', icon: '📋', color: T.primary }, ...EXPENSE_CATS].map(c => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12.5,
              cursor: 'pointer', whiteSpace: 'nowrap',
              background: filter === c.id ? (c.color || T.primary) : T.card,
              color: filter === c.id ? '#000' : T.sub,
              border: `1px solid ${filter === c.id ? (c.color || T.primary) : T.border}`,
              fontWeight: filter === c.id ? 700 : 400, transition: 'all .15s',
            }}
          >
            {c.icon} {c.label.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={15} color={T.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          placeholder="Search expenses..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={e => e.target.style.borderColor = T.primary}
          onBlur={e => e.target.style.borderColor = T.border}
          style={{
            width: '100%', background: T.card, border: `1.5px solid ${T.border}`,
            borderRadius: 11, padding: '9px 14px 9px 38px', color: T.text,
            fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s',
          }}
        />
      </div>

      <Card style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <Empty icon="💸" title="No expenses found" desc={expenses.length === 0 ? "Click 'Add Expense' to start tracking your spending!" : "Try a different filter or search term"} />
        ) : (
          filtered.map((e, i) => {
            const cat = EXPENSE_CATS.find(c => c.id === e.category)
            return (
              <div
                key={e.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '13px 20px',
                  borderBottom: i < filtered.length - 1 ? `1px solid ${T.border}` : 'none',
                  transition: 'background .12s',
                }}
                onMouseEnter={ev => ev.currentTarget.style.background = T.card2}
                onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 13,
                    background: `${cat?.color}22`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 19, flexShrink: 0,
                  }}>
                    {cat?.icon || '💰'}
                  </div>
                  <div>
                    <p style={{ color: T.text, fontWeight: 500, fontSize: 14 }}>
                      {e.notes || cat?.label || 'Expense'}
                    </p>
                    <p style={{ color: T.muted, fontSize: 12, marginTop: 2 }}>
                      {e.date}
                      <span style={{ display: 'inline-block', width: 3, height: 3, borderRadius: '50%', background: T.muted, margin: '0 6px', verticalAlign: 'middle' }} />
                      {cat?.label}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: T.red, fontWeight: 700, fontSize: 15, minWidth: 80, textAlign: 'right' }}>
                    -{fmt(e.amount, currency)}
                  </span>
                  <button
                    onClick={() => openEdit(e)}
                    style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, cursor: 'pointer', color: T.sub, padding: 7, display: 'flex', alignItems: 'center' }}
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    onClick={() => del(e.id)}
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
        <Modal title={edit ? 'Edit Expense' : 'Add New Expense'} onClose={() => setOpen(false)}>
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
            options={EXPENSE_CATS.map(c => ({ value: c.id, label: `${c.icon} ${c.label}` }))}
          />
          <Field
            label="Date"
            type="date"
            value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
          />
          <Field
            label="Notes (optional)"
            placeholder="What was this for?"
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
          />
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <Btn onClick={save} style={{ flex: 1 }} disabled={!form.amount || +form.amount <= 0}>
              <CheckCircle size={15} />{edit ? 'Update' : 'Add Expense'}
            </Btn>
            <Btn variant="ghost" onClick={() => setOpen(false)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
