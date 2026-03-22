import { useState } from 'react'
import { Plus, Trash2, CheckCircle, Bell } from 'lucide-react'
import { T } from '../constants'
import { uid, today, fmt } from '../hooks/useStorage'
import { Card, Modal, Field, Select, Btn, PageHeader, Empty } from '../components/ui'

export default function CalendarPage({ events, setEvents, currency }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', budget: '', date: today(), reminder: '1week' })

  const save = () => {
    if (!form.title || !form.date) return
    setEvents(p => [...p, { id: uid(), ...form }])
    setOpen(false)
    setForm({ title: '', description: '', budget: '', date: today(), reminder: '1week' })
  }
  const del = id => { if (window.confirm('Delete this event?')) setEvents(p => p.filter(e => e.id !== id)) }

  const upcoming = [...events].filter(e => new Date(e.date) >= new Date(today())).sort((a, b) => new Date(a.date) - new Date(b.date))
  const past = [...events].filter(e => new Date(e.date) < new Date(today())).sort((a, b) => new Date(b.date) - new Date(a.date))

  const getDaysUntil = date => {
    const diff = (new Date(date) - new Date(today())) / (1000 * 60 * 60 * 24)
    return Math.ceil(diff)
  }

  const remLabel = r => ({
    '1day': '1 Day Before', '3days': '3 Days Before',
    '1week': '1 Week Before', '2weeks': '2 Weeks Before',
  }[r] || r)

  return (
    <div>
      <PageHeader
        title="Calendar & Events"
        subtitle={`${upcoming.length} upcoming · ${past.length} past`}
        action={<Btn onClick={() => setOpen(true)}><Plus size={16} />Add Event</Btn>}
      />

      {events.length === 0 ? (
        <Card><Empty icon="📅" title="No events planned" desc="Plan financial events like insurance renewals, tax deadlines, or big purchases!" /></Card>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <p style={{ color: T.primary, fontSize: 12, fontWeight: 700, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
                📅 Upcoming Events
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                {upcoming.map(ev => {
                  const days = getDaysUntil(ev.date)
                  const urgent = days <= 3
                  const soon = days <= 7
                  return (
                    <div
                      key={ev.id}
                      className="flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-xl"
                      style={{
                        background: T.card,
                        border: `1px solid ${urgent ? T.red : soon ? T.gold : T.primary}35`,
                        borderLeft: `4px solid ${urgent ? T.red : soon ? T.gold : T.primary}`,
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                          <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15 }}>{ev.title}</h3>
                          <span style={{
                            padding: '2px 9px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                            background: urgent ? `${T.red}20` : soon ? `${T.gold}20` : `${T.primary}15`,
                            color: urgent ? T.red : soon ? T.gold : T.primary,
                          }}>
                            {days === 0 ? 'Today!' : days === 1 ? 'Tomorrow!' : `${days} days`}
                          </span>
                        </div>
                        {ev.description && <p style={{ color: T.sub, fontSize: 13, marginBottom: 10 }}>{ev.description}</p>}
                        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                          <span style={{ color: T.sub, fontSize: 13 }}>📅 {ev.date}</span>
                          {ev.budget && <span style={{ color: T.gold, fontSize: 13, fontWeight: 600 }}>💰 Budget: {fmt(ev.budget, currency)}</span>}
                          <span style={{ color: T.muted, fontSize: 13 }}>
                            <Bell size={11} style={{ display: 'inline', marginRight: 4 }} />
                            {remLabel(ev.reminder)}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => del(ev.id)} className="self-end sm:self-auto p-1 text-gray-500 hover:text-red-500" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <p style={{ color: T.muted, fontSize: 12, fontWeight: 700, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
                Past Events
              </p>
              <div style={{ display: 'grid', gap: 8 }}>
                {past.map(ev => (
                  <div key={ev.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 rounded-xl gap-2 opacity-50" style={{ background: T.card, border: `1px solid ${T.border}` }}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span style={{ color: T.text, fontSize: 14, fontWeight: 500 }}>{ev.title}</span>
                      <span style={{ color: T.muted, fontSize: 12, marginLeft: 14 }}>📅 {ev.date}</span>
                      {ev.budget && <span style={{ color: T.muted, fontSize: 12 }}>· {fmt(ev.budget, currency)}</span>}
                    </div>
                    <button onClick={() => del(ev.id)} className="self-end sm:self-auto p-1 text-gray-500 hover:text-red-500" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {open && (
        <Modal title="Add Event" onClose={() => setOpen(false)}>
          <Field label="Event Title" placeholder="e.g. Annual Car Insurance, Tax Filing" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          <Field label="Description (optional)" placeholder="Details about this event..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          <Field label="Budget (optional)" type="number" placeholder="Estimated cost" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} />
          <Field label="Event Date" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
          <Select
            label="Reminder"
            value={form.reminder}
            onChange={e => setForm(p => ({ ...p, reminder: e.target.value }))}
            options={[
              { value: '1day', label: '1 Day Before' },
              { value: '3days', label: '3 Days Before' },
              { value: '1week', label: '1 Week Before' },
              { value: '2weeks', label: '2 Weeks Before' },
            ]}
          />
          <div className="flex flex-col sm:flex-row gap-2 mt-2">
            <Btn onClick={save} style={{ flex: 1 }} disabled={!form.title || !form.date}><CheckCircle size={15} />Add Event</Btn>
            <Btn variant="ghost" onClick={() => setOpen(false)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
