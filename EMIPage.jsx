import { useState } from 'react'
import { Plus, Trash2, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { T } from '../constants'
import { fmt, uid, today } from '../hooks/useStorage'
import { Card, Modal, Field, Select, Btn, PageHeader, Empty, Badge } from '../components/ui'

export default function EMIPage({ emis, setEmis, currency }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: '', amount: '', dueDate: '', description: '', status: 'pending',
  })

  const save = () => {
    if (!form.name || !form.amount) return
    setEmis(p => [...p, { id: uid(), ...form }])
    setOpen(false)
    setForm({ name: '', amount: '', dueDate: '', description: '', status: 'pending' })
  }
  const toggle = id => setEmis(p => p.map(e => e.id === id ? { ...e, status: e.status === 'paid' ? 'pending' : 'paid' } : e))
  const del = id => { if (window.confirm('Delete this EMI?')) setEmis(p => p.filter(e => e.id !== id)) }

  const totalPending = emis.filter(e => e.status === 'pending').reduce((s, e) => s + (+e.amount), 0)
  const totalPaid = emis.filter(e => e.status === 'paid').reduce((s, e) => s + (+e.amount), 0)

  const isOverdue = e => e.dueDate && new Date(e.dueDate) < new Date(today()) && e.status === 'pending'
  const isDueSoon = e => {
    if (!e.dueDate || e.status === 'paid') return false
    const diff = (new Date(e.dueDate) - new Date(today())) / (1000 * 60 * 60 * 24)
    return diff >= 0 && diff <= 7
  }

  return (
    <div>
      <PageHeader
        title="EMI Tracker"
        subtitle={`Pending: ${fmt(totalPending, currency)} · Paid: ${fmt(totalPaid, currency)}`}
        action={<Btn onClick={() => setOpen(true)}><Plus size={16} />Add EMI</Btn>}
      />

      {/* Summary strip */}
      {emis.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total EMIs', value: emis.length, color: T.blue },
            { label: 'Pending', value: emis.filter(e => e.status === 'pending').length, color: T.gold },
            { label: 'Paid', value: emis.filter(e => e.status === 'paid').length, color: T.green },
          ].map(s => (
            <div key={s.label} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: '14px 18px', textAlign: 'center' }}>
              <p style={{ color: s.color, fontSize: 22, fontWeight: 800 }}>{s.value}</p>
              <p style={{ color: T.muted, fontSize: 12, marginTop: 4 }}>{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {emis.length === 0 ? (
          <div className="col-span-full">
            <Card><Empty icon="💳" title="No EMIs tracked" desc="Add your loan installments to track payment schedules and due dates" /></Card>
          </div>
        ) : (
          emis.map(e => (
            <Card
              key={e.id}
              style={{ padding: 22, transition: 'border-color .2s' }}
              glow={e.status === 'paid' ? `${T.green}50` : isOverdue(e) ? `${T.red}50` : isDueSoon(e) ? `${T.gold}50` : T.border}
            >
              {/* Header */}
              <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-2">
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15 }}>{e.name}</h3>
                  {e.description && <p style={{ color: T.muted, fontSize: 12, marginTop: 3 }}>{e.description}</p>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {isOverdue(e) && <AlertCircle size={14} color={T.red} />}
                  {isDueSoon(e) && <Clock size={14} color={T.gold} />}
                  <Badge color={e.status === 'paid' ? T.green : isOverdue(e) ? T.red : T.gold}>
                    {e.status === 'paid' ? '✓ Paid' : isOverdue(e) ? 'Overdue' : '⏳ Pending'}
                  </Badge>
                </div>
              </div>

              <p style={{ color: T.primary, fontSize: 24, fontWeight: 800, marginBottom: 10 }}>
                {fmt(e.amount, currency)}
                <span style={{ color: T.muted, fontSize: 12, fontWeight: 400, marginLeft: 6 }}>/month</span>
              </p>

              {e.dueDate && (
                <p style={{ color: isOverdue(e) ? T.red : isDueSoon(e) ? T.gold : T.muted, fontSize: 13, marginBottom: 16 }}>
                  📅 Due: {e.dueDate}
                  {isOverdue(e) && ' — OVERDUE!'}
                  {isDueSoon(e) && ' — Due soon!'}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => toggle(e.id)}
                  style={{
                    flex: 1, padding: '9px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    background: e.status === 'paid' ? T.card : `${T.green}18`,
                    color: e.status === 'paid' ? T.muted : T.green,
                    border: `1px solid ${e.status === 'paid' ? T.border : T.green}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}
                >
                  <CheckCircle size={13} />
                  {e.status === 'paid' ? 'Mark Pending' : 'Mark Paid'}
                </button>
                <button
                  onClick={() => del(e.id)}
                  style={{
                    padding: '9px 14px', borderRadius: 9, cursor: 'pointer',
                    background: `${T.red}15`, color: T.red, border: `1px solid ${T.red}30`,
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>

      {open && (
        <Modal title="Add EMI" onClose={() => setOpen(false)}>
          <Field label="EMI Name" placeholder="e.g. Home Loan, Car Loan EMI" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          <Field label="Monthly Amount" type="number" placeholder="0.00" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
          <Field label="Due Date" type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
          <Field label="Description (optional)" placeholder="Bank name, loan details..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          <Select
            label="Status"
            value={form.status}
            onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
            options={[{ value: 'pending', label: '⏳ Pending' }, { value: 'paid', label: '✓ Paid' }]}
          />
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <Btn onClick={save} style={{ flex: 1 }} disabled={!form.name || !form.amount}><CheckCircle size={15} />Add EMI</Btn>
            <Btn variant="ghost" onClick={() => setOpen(false)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
