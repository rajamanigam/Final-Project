import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts'
import {
  Plus, Trash2, Edit, CheckCircle, ArrowLeft,
  AlertCircle, Sparkles, ChevronUp, BarChart3,
  TrendingUp, Target, Activity,
} from 'lucide-react'
import { T, EXPENSE_CATS, AVATARS } from '../constants'
import { uid, today, fmt } from '../hooks/useStorage'
import { Card, Modal, Field, Select, Btn, PageHeader, Empty, ProgressBar, SectionTitle } from '../components/ui'

// ── Gemini AI ─────────────────────────────────────────────────────────────────
const GEMINI_KEY = 'AIzaSyDnIFsRkAnOzIp65BAx08UaMcM9sj_I-Nk'
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`

// ── Member colour palette ─────────────────────────────────────────────────────
const MEMBER_COLORS = [
  '#00e5b0','#7c6af0','#f59e0b','#f43f5e',
  '#38bdf8','#10b981','#fb923c','#c084fc',
  '#4ade80','#f472b6','#06b6d4','#a78bfa',
]
const mc  = idx => MEMBER_COLORS[idx % MEMBER_COLORS.length]
const TTS = { background:'#0c1422', border:'1px solid #1c2d42', borderRadius:10, fontSize:12 }

// ─────────────────────────────────────────────────────────────────────────────
// Add/Edit Expense Modal
// ─────────────────────────────────────────────────────────────────────────────
function ExpenseModal({ form, setForm, onSave, onClose, isEdit, members, currency }) {
  const valid = form.memberId && form.amount && +form.amount > 0
  return (
    <Modal title={isEdit ? 'Edit Expense' : 'Add Family Expense'} onClose={onClose}>
      {/* Member selector */}
      <div style={{ marginBottom:16 }}>
        <label style={{ color:T.sub, fontSize:12.5, display:'block', marginBottom:10, fontWeight:500, textTransform:'uppercase', letterSpacing:.5 }}>
          Family Member *
        </label>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {members.map((m, i) => (
            <button
              key={m.id}
              onClick={() => setForm(p => ({ ...p, memberId: m.id }))}
              style={{
                display:'flex', alignItems:'center', gap:8,
                padding:'8px 14px', borderRadius:11, cursor:'pointer',
                background: form.memberId === m.id ? `${mc(i)}20` : T.bg,
                border: `2px solid ${form.memberId === m.id ? mc(i) : T.border}`,
                transition:'all .15s',
              }}
            >
              <span style={{ fontSize:20 }}>{m.emoji}</span>
              <span style={{ color: form.memberId === m.id ? T.text : T.sub, fontSize:13, fontWeight: form.memberId === m.id ? 700 : 400 }}>
                {m.name}
              </span>
            </button>
          ))}
        </div>
        {!form.memberId && (
          <p style={{ color:T.red, fontSize:11.5, marginTop:6 }}>Please select a family member</p>
        )}
      </div>

      <Field
        label="Amount *"
        type="number"
        placeholder="0.00"
        value={form.amount}
        onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
      />
      <Select
        label="Category *"
        value={form.category}
        onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
        options={EXPENSE_CATS.map(c => ({ value: c.id, label: `${c.icon} ${c.label}` }))}
      />
      <Field
        label="Date *"
        type="date"
        value={form.date}
        onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
      />
      <Field
        label="Notes (optional)"
        placeholder="What was this expense for?"
        value={form.notes}
        onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
      />
      <div style={{ display:'flex', gap:10, marginTop:6 }}>
        <Btn onClick={onSave} style={{ flex:1 }} disabled={!valid}>
          <CheckCircle size={14}/>{isEdit ? 'Update' : 'Add Expense'}
        </Btn>
        <Btn variant="ghost" onClick={onClose} style={{ flex:1 }}>Cancel</Btn>
      </div>
    </Modal>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Add Member Modal
// ─────────────────────────────────────────────────────────────────────────────
function MemberModal({ form, setForm, onSave, onClose }) {
  return (
    <Modal title="Add Family Member" onClose={onClose}>
      <Field
        label="Name *"
        placeholder="e.g. Priya, Rahul, Aarav"
        value={form.name}
        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
      />
      <Field
        label="Relationship (optional)"
        placeholder="e.g. Spouse, Child, Parent, Sibling"
        value={form.relationship}
        onChange={e => setForm(p => ({ ...p, relationship: e.target.value }))}
      />
      <div style={{ marginBottom:18 }}>
        <label style={{ color:T.sub, fontSize:12.5, display:'block', marginBottom:10, fontWeight:500, textTransform:'uppercase', letterSpacing:.5 }}>
          Choose Avatar
        </label>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {AVATARS.map(em => (
            <button
              key={em}
              onClick={() => setForm(p => ({ ...p, emoji: em }))}
              style={{
                width:46, height:46, fontSize:24, borderRadius:12, cursor:'pointer',
                background: form.emoji === em ? T.primaryD : T.card,
                border: `2px solid ${form.emoji === em ? T.primary : T.border}`,
                transition:'all .15s',
              }}
            >
              {em}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display:'flex', gap:10 }}>
        <Btn onClick={onSave} style={{ flex:1 }} disabled={!form.name}>
          <CheckCircle size={14}/>Add Member
        </Btn>
        <Btn variant="ghost" onClick={onClose} style={{ flex:1 }}>Cancel</Btn>
      </div>
    </Modal>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Gemini AI Suggestions Panel
// ─────────────────────────────────────────────────────────────────────────────
function AIPanel({ members, familyExpenses, currency }) {
  const [open,    setOpen]    = useState(false)
  const [loading, setLoading] = useState(false)
  const [text,    setText]    = useState('')

  const expsOf  = mId => familyExpenses.filter(e => e.memberId === mId)
  const totalOf = mId => expsOf(mId).reduce((s,e) => s+(+e.amount), 0)
  const grand   = familyExpenses.reduce((s,e) => s+(+e.amount), 0)
  const avg     = grand / Math.max(1, members.length)

  const analyse = async () => {
    if (!grand) { setText('Add family expenses first to get AI suggestions!'); setOpen(true); return }
    setLoading(true); setOpen(true)

    const stats = members.map(m => {
      const exps  = expsOf(m.id)
      const total = totalOf(m.id)
      const catBreakdown = EXPENSE_CATS.map(c => {
        const t = exps.filter(e => e.category === c.id).reduce((s,e) => s+(+e.amount), 0)
        return t > 0
          ? `${c.label}=${fmt(t,currency)} (${total>0?(t/total*100).toFixed(0):0}%)`
          : null
      }).filter(Boolean).join(', ')
      const pctOfFamily = grand > 0 ? (total/grand*100).toFixed(1) : 0
      return `• ${m.name} (${m.relationship||'member'}): Total=${fmt(total,currency)} [${pctOfFamily}% of family spend]\n  Categories: ${catBreakdown||'none'}`
    }).join('\n')

    const prompt = `You are a smart family financial advisor. Analyse this family's spending data and give clear, actionable insights.

FAMILY SPENDING DATA:
${stats}

FAMILY TOTALS:
- Grand Total: ${fmt(grand, currency)}
- Average per member: ${fmt(avg, currency)}
- Members: ${members.length}

Give a structured analysis:

🔴 OVERSPENDING ALERTS
Who is spending above the family average? In which categories? By how much exactly? Use names and exact amounts.

🟡 CATEGORY WARNINGS  
Which spending categories are too high across the family? Which member is the biggest spender in each problem category?

🟢 SMART SPENDERS
Who manages budget well? What can others learn from them?

💡 TOP 4 RECOMMENDATIONS
Specific, actionable tips using real names and amounts to optimize family budget.

📊 FAMILY SNAPSHOT
One-sentence summary of family's financial health.

Use **bold** for names and key amounts. Be specific. Max 350 words.`

    try {
      const res  = await fetch(GEMINI_URL, {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({
          contents:[{ parts:[{ text: prompt }] }],
          generationConfig:{ temperature:0.7, maxOutputTokens:700 },
        }),
      })
      const data = await res.json()
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      setText(reply || 'Could not generate suggestions. Please try again.')
    } catch {
      setText('⚠️ Connection error. Check internet connection and retry.')
    }
    setLoading(false)
  }

  const renderLines = txt => txt.split('\n').map((line, i) => {
    const html = line.replace(/\*\*(.*?)\*\*/g, (_,t) => `<strong style="color:${T.primary};font-weight:700">${t}</strong>`)
    return (
      <p
        key={i}
        style={{ color:T.sub, fontSize:13.5, marginBottom: line==='' ? 8 : 4, lineHeight:1.75 }}
        dangerouslySetInnerHTML={{ __html: html || '&nbsp;' }}
      />
    )
  })

  return (
    <Card style={{ padding:24, border:`1px solid ${T.primary}30`, marginBottom:24 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: open ? 20 : 0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{
            width:44, height:44, borderRadius:13,
            background:`linear-gradient(135deg,${T.primary},${T.accent})`,
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:`0 6px 20px ${T.primary}30`,
          }}>
            <Sparkles size={20} color="#fff"/>
          </div>
          <div>
            <h3 style={{ color:T.text, fontWeight:800, fontSize:16 }}>AI Family Budget Advisor</h3>
            <p style={{ color:T.sub, fontSize:12, marginTop:2 }}>
              Powered by Gemini · Identifies overspending, problem categories & fixes
            </p>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {open && (
            <button
              onClick={() => setOpen(false)}
              style={{ background:'none', border:'none', cursor:'pointer', color:T.muted, padding:6, display:'flex', alignItems:'center' }}
            >
              <ChevronUp size={16}/>
            </button>
          )}
          <Btn onClick={analyse} disabled={loading} variant={open ? 'ghost' : 'primary'} style={{ fontSize:13 }}>
            {loading ? '⏳ Analysing...' : open ? '↺ Refresh' : '✨ Get AI Suggestions'}
          </Btn>
        </div>
      </div>

      {open && (
        <div style={{ background:T.bg, borderRadius:14, padding:'18px 22px', border:`1px solid ${T.border}` }}>
          {loading ? (
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ display:'flex', gap:5 }}>
                {[0,1,2].map(j => (
                  <div key={j} style={{ width:8, height:8, borderRadius:'50%', background:T.primary, animation:'bounce 1.2s infinite', animationDelay:`${j*.25}s` }}/>
                ))}
              </div>
              <span style={{ color:T.sub, fontSize:13 }}>Analysing family spending with Gemini AI…</span>
            </div>
          ) : renderLines(text)}
        </div>
      )}
    </Card>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Member Detail Page (individual view)
// ─────────────────────────────────────────────────────────────────────────────
function MemberDetail({ member, mIdx, familyExpenses, setFamilyExpenses, familyMembers, currency, onBack }) {
  const [addOpen,    setAddOpen]    = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [filterCat,  setFilterCat]  = useState('all')
  const [expForm,    setExpForm]    = useState({ memberId: member.id, amount:'', category:'food', date:today(), notes:'' })

  const color  = mc(mIdx)
  const myExps = familyExpenses.filter(e => e.memberId === member.id)
  const total  = myExps.reduce((s,e) => s+(+e.amount), 0)

  const openAdd = () => {
    setEditTarget(null)
    setExpForm({ memberId: member.id, amount:'', category:'food', date:today(), notes:'' })
    setAddOpen(true)
  }
  const openEdit = exp => {
    setEditTarget(exp)
    setExpForm({ memberId: exp.memberId, amount: exp.amount, category: exp.category, date: exp.date, notes: exp.notes })
    setAddOpen(true)
  }
  const saveExp = () => {
    if (!expForm.memberId || !expForm.amount || +expForm.amount <= 0) return
    editTarget
      ? setFamilyExpenses(p => p.map(e => e.id === editTarget.id ? { ...e, ...expForm } : e))
      : setFamilyExpenses(p => [...p, { id: uid(), ...expForm }])
    setAddOpen(false)
  }
  const delExp = id => { if (window.confirm('Delete this expense?')) setFamilyExpenses(p => p.filter(e => e.id !== id)) }

  const catPie = EXPENSE_CATS.map(c => ({
    name:  c.label.split(' ')[0],
    label: c.label,
    value: myExps.filter(e => e.category === c.id).reduce((s,e) => s+(+e.amount), 0),
    color: c.color,
    icon:  c.icon,
  })).filter(c => c.value > 0).sort((a,b) => b.value - a.value)

  const topCat   = catPie[0]
  const filtered = myExps
    .filter(e => filterCat === 'all' || e.category === filterCat)
    .sort((a,b) => new Date(b.date)-new Date(a.date))

  return (
    <div>
      {/* Header bar */}
      <div className="animate-fadeUp" style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
        <button
          onClick={onBack}
          style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:10, padding:'8px 14px', cursor:'pointer', color:T.sub, display:'flex', alignItems:'center', gap:7, fontSize:13 }}
        >
          <ArrowLeft size={14}/>Back to Family
        </button>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:58, height:58, borderRadius:18, background:`${color}18`, border:`2px solid ${color}50`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>
            {member.emoji}
          </div>
          <div>
            <h1 style={{ color:T.text, fontSize:22, fontWeight:800, letterSpacing:-0.5 }}>{member.name}</h1>
            {member.relationship && <p style={{ color:T.sub, fontSize:13, marginTop:2 }}>{member.relationship}</p>}
          </div>
        </div>
        <div style={{ marginLeft:'auto' }}>
          <Btn onClick={openAdd}><Plus size={15}/>Add Expense</Btn>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))', gap:13, marginBottom:22 }}>
        {[
          { label:'Total Spent',   value: fmt(total, currency),                                                 col: color },
          { label:'Transactions',  value: myExps.length,                                                        col: T.blue },
          { label:'Top Category',  value: topCat ? `${topCat.icon} ${topCat.name}` : 'None',                   col: topCat?.color || T.muted },
          { label:'Avg per Entry', value: myExps.length ? fmt(total/myExps.length, currency) : fmt(0,currency), col: T.gold },
        ].map((s,i) => (
          <div
            key={i}
            className="animate-fadeUp"
            style={{ animationDelay:`${i*.05}s`, background:T.card, border:`1px solid ${T.border}`, borderRadius:14, padding:'16px 18px' }}
          >
            <p style={{ color:T.sub, fontSize:11, textTransform:'uppercase', letterSpacing:.6, marginBottom:6 }}>{s.label}</p>
            <p style={{ color:s.col, fontSize:19, fontWeight:800 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Individual charts */}
      {myExps.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:22 }}>
          <Card style={{ padding:22 }}>
            <SectionTitle>📊 Spending by Category</SectionTitle>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <ResponsiveContainer width="52%" height={200}>
                <PieChart>
                  <Pie data={catPie} cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3} dataKey="value">
                    {catPie.map((c,i) => <Cell key={i} fill={c.color}/>)}
                  </Pie>
                  <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Amount']}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex:1, overflow:'hidden' }}>
                {catPie.map((c,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:9 }}>
                    <div style={{ width:9, height:9, borderRadius:'50%', background:c.color, flexShrink:0 }}/>
                    <span style={{ color:T.sub, fontSize:12, flex:1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{c.icon} {c.name}</span>
                    <span style={{ color:T.text, fontSize:11, fontWeight:700 }}>{fmt(c.value,currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card style={{ padding:22 }}>
            <SectionTitle>📉 Amount by Category</SectionTitle>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={catPie} layout="vertical" barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false}/>
                <XAxis type="number" stroke={T.muted} tick={{ fontSize:10 }} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v}/>
                <YAxis type="category" dataKey="name" stroke={T.muted} tick={{ fontSize:11 }} width={68}/>
                <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Amount']}/>
                <Bar dataKey="value" radius={[0,5,5,0]}>
                  {catPie.map((c,i) => <Cell key={i} fill={c.color}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* Expense list with category filter */}
      <Card style={{ overflow:'hidden' }}>
        <div style={{ padding:'14px 20px 12px', borderBottom:`1px solid ${T.border}` }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
            <h3 style={{ color:T.text, fontWeight:700, fontSize:15 }}>
              {member.name}'s Expenses
              <span style={{ color:T.muted, fontSize:12, fontWeight:400, marginLeft:8 }}>({filtered.length})</span>
            </h3>
          </div>
          <div style={{ display:'flex', gap:6, overflowX:'auto', paddingBottom:2 }}>
            {[{ id:'all', label:'All', icon:'📋', color:T.primary }, ...EXPENSE_CATS].map(c => (
              <button
                key={c.id}
                onClick={() => setFilterCat(c.id)}
                style={{
                  padding:'4px 11px', borderRadius:16, fontSize:11.5, cursor:'pointer', whiteSpace:'nowrap',
                  background: filterCat===c.id ? (c.color||T.primary) : T.card2,
                  color:      filterCat===c.id ? '#000' : T.muted,
                  border:     `1px solid ${filterCat===c.id ? (c.color||T.primary) : T.border}`,
                  fontWeight: filterCat===c.id ? 700 : 400,
                  transition:'all .12s',
                }}
              >
                {c.icon} {(c.label||'All').split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <Empty
            icon="💸"
            title={myExps.length === 0 ? 'No expenses yet' : 'Nothing in this category'}
            desc={myExps.length === 0
              ? `Click 'Add Expense' to log ${member.name}'s first expense!`
              : 'Switch category or add a new expense.'}
          />
        ) : (
          filtered.map((e,i) => {
            const cat = EXPENSE_CATS.find(c => c.id === e.category)
            return (
              <div
                key={e.id}
                style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 20px', borderBottom: i<filtered.length-1?`1px solid ${T.border}`:'none', transition:'background .12s' }}
                onMouseEnter={ev => ev.currentTarget.style.background = T.card2}
                onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:`${cat?.color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:19, flexShrink:0 }}>
                    {cat?.icon||'💰'}
                  </div>
                  <div>
                    <p style={{ color:T.text, fontWeight:500, fontSize:14 }}>{e.notes||cat?.label||'Expense'}</p>
                    <p style={{ color:T.muted, fontSize:12, marginTop:2 }}>{e.date} · {cat?.label}</p>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ color:T.red, fontWeight:700, fontSize:14, minWidth:80, textAlign:'right' }}>
                    -{fmt(e.amount,currency)}
                  </span>
                  <button onClick={()=>openEdit(e)} style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:8, cursor:'pointer', color:T.sub, padding:7, display:'flex', alignItems:'center' }}>
                    <Edit size={13}/>
                  </button>
                  <button onClick={()=>delExp(e.id)} style={{ background:`${T.red}15`, border:`1px solid ${T.red}30`, borderRadius:8, cursor:'pointer', color:T.red, padding:7, display:'flex', alignItems:'center' }}>
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </Card>

      {addOpen && (
        <ExpenseModal
          form={expForm}
          setForm={setExpForm}
          onSave={saveExp}
          onClose={() => setAddOpen(false)}
          isEdit={!!editTarget}
          members={familyMembers}
          currency={currency}
        />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Family Page — Overview
// ─────────────────────────────────────────────────────────────────────────────
export default function FamilyPage({ familyMembers, setFamilyMembers, familyExpenses, setFamilyExpenses, currency }) {
  const [view,       setView]       = useState('overview')
  const [chartTab,   setChartTab]   = useState('bar')
  const [addMember,  setAddMember]  = useState(false)
  const [addExpOpen, setAddExpOpen] = useState(false)
  const [memberForm, setMemberForm] = useState({ name:'', emoji:'👤', relationship:'' })
  const [expForm,    setExpForm]    = useState({ memberId:'', amount:'', category:'food', date:today(), notes:'' })

  const allExps = familyExpenses || []
  const expsOf  = mId => allExps.filter(e => e.memberId === mId)
  const totalOf = mId => expsOf(mId).reduce((s,e) => s+(+e.amount), 0)
  const grand   = allExps.reduce((s,e) => s+(+e.amount), 0)
  const avg     = grand / Math.max(1, familyMembers.length)

  // Member CRUD
  const saveMember = () => {
    if (!memberForm.name) return
    setFamilyMembers(p => [...p, { id: uid(), ...memberForm }])
    setAddMember(false)
    setMemberForm({ name:'', emoji:'👤', relationship:'' })
  }
  const delMember = id => {
    if (!window.confirm('Remove this member and all their expenses?')) return
    setFamilyMembers(p => p.filter(m => m.id !== id))
    setFamilyExpenses(p => p.filter(e => e.memberId !== id))
    if (view === id) setView('overview')
  }

  // Quick add expense from overview
  const openQuickAdd = (mId = '') => {
    setExpForm({ memberId: mId || familyMembers[0]?.id || '', amount:'', category:'food', date:today(), notes:'' })
    setAddExpOpen(true)
  }
  const saveQuickExp = () => {
    if (!expForm.memberId || !expForm.amount || +expForm.amount <= 0) return
    setFamilyExpenses(p => [...p, { id: uid(), ...expForm }])
    setAddExpOpen(false)
  }

  // Route to member detail
  const activeMember = familyMembers.find(m => m.id === view)
  const activeMIdx   = familyMembers.findIndex(m => m.id === view)
  if (activeMember) {
    return (
      <MemberDetail
        member={activeMember}
        mIdx={activeMIdx}
        familyExpenses={allExps}
        setFamilyExpenses={setFamilyExpenses}
        familyMembers={familyMembers}
        currency={currency}
        onBack={() => setView('overview')}
      />
    )
  }

  // Chart data
  const memberBars = familyMembers.map((m,i) => ({
    name:  m.name.split(' ')[0],
    emoji: m.emoji,
    total: totalOf(m.id),
    color: mc(i),
  }))

  const familyCatData = EXPENSE_CATS.map(c => ({
    name:  c.label.split(' ')[0],
    value: allExps.filter(e => e.category === c.id).reduce((s,e) => s+(+e.amount), 0),
    color: c.color,
    icon:  c.icon,
  })).filter(c => c.value > 0)

  const stackedData = EXPENSE_CATS.map(c => {
    const row = { cat: `${c.icon} ${c.label.split(' ')[0]}` }
    let any = false
    familyMembers.forEach(m => {
      const v = expsOf(m.id).filter(e => e.category===c.id).reduce((s,e) => s+(+e.amount), 0)
      row[m.name.split(' ')[0]] = v
      if (v > 0) any = true
    })
    return any ? row : null
  }).filter(Boolean)

  const radarData = EXPENSE_CATS
    .filter(c => allExps.some(e => e.category === c.id))
    .map(c => {
      const row = { cat: c.label.split(' ')[0] }
      familyMembers.forEach(m => {
        row[m.name.split(' ')[0]] = expsOf(m.id).filter(e => e.category===c.id).reduce((s,e) => s+(+e.amount), 0)
      })
      return row
    })

  const overspenders = familyMembers
    .map((m,i) => ({ ...m, total: totalOf(m.id), idx: i }))
    .filter(m => m.total > avg*1.2 && familyMembers.length > 1)
    .sort((a,b) => b.total - a.total)

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Family Expenses"
        subtitle={`${familyMembers.length} member(s) · Total: ${fmt(grand, currency)}`}
        action={
          <div style={{ display:'flex', gap:10 }}>
            {familyMembers.length > 0 && (
              <Btn variant="ghost" onClick={() => openQuickAdd()}>
                <Plus size={15}/>Add Expense
              </Btn>
            )}
            <Btn onClick={() => setAddMember(true)}>
              <Plus size={15}/>Add Member
            </Btn>
          </div>
        }
      />

      {familyMembers.length === 0 ? (
        <Card>
          <Empty
            icon="👨‍👩‍👧"
            title="No family members yet"
            desc="Add family members to track their individual spending, compare budgets, and get AI suggestions on who spends too much and in which category!"
          />
        </Card>
      ) : (
        <>
          {/* ── Member Cards Grid ─────────────────────────────────────────── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(245px, 1fr))', gap:16, marginBottom:26 }}>
            {familyMembers.map((m, mIdx) => {
              const color  = mc(mIdx)
              const mTotal = totalOf(m.id)
              const mExps  = expsOf(m.id)
              const pct    = grand > 0 ? (mTotal/grand*100) : 0
              const isOver = mTotal > avg*1.2 && familyMembers.length > 1
              const topCat = EXPENSE_CATS
                .map(c => ({ ...c, t: mExps.filter(e=>e.category===c.id).reduce((s,e)=>s+(+e.amount),0) }))
                .sort((a,b) => b.t - a.t)[0]

              return (
                <Card
                  key={m.id}
                  glow={isOver ? `${T.red}55` : `${color}55`}
                  style={{ padding:22, cursor:'pointer', transition:'all .2s', position:'relative' }}
                  onClick={() => setView(m.id)}
                  onMouseEnter={e => e.currentTarget.style.transform='translateY(-3px)'}
                  onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
                >
                  {/* Overspend badge */}
                  {isOver && (
                    <div style={{ position:'absolute', top:14, right:14 }}>
                      <AlertCircle size={18} color={T.red}/>
                    </div>
                  )}

                  {/* Avatar + Name */}
                  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                    <div style={{ width:54, height:54, borderRadius:17, background:`${color}18`, border:`2px solid ${color}45`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, flexShrink:0 }}>
                      {m.emoji}
                    </div>
                    <div>
                      <p style={{ color:T.text, fontWeight:700, fontSize:15 }}>{m.name}</p>
                      {m.relationship && <p style={{ color:T.muted, fontSize:12, marginTop:2 }}>{m.relationship}</p>}
                    </div>
                  </div>

                  {/* Total spent */}
                  <p style={{ color, fontSize:24, fontWeight:800, letterSpacing:-0.5, marginBottom:8 }}>
                    {fmt(mTotal, currency)}
                  </p>

                  {/* Progress bar vs family total */}
                  <div style={{ marginBottom:10 }}>
                    <ProgressBar value={mTotal} max={grand||1} color={color} height={5}/>
                    <p style={{ color:T.muted, fontSize:11, marginTop:5 }}>
                      {pct.toFixed(0)}% of family · {mExps.length} expense{mExps.length!==1?'s':''}
                    </p>
                  </div>

                  {/* Top category */}
                  {topCat?.t > 0 && (
                    <p style={{ color:T.sub, fontSize:12, marginBottom:14 }}>
                      Top: {topCat.icon} {topCat.label.split(' ')[0]} · {fmt(topCat.t,currency)}
                    </p>
                  )}

                  {/* Overspend warning */}
                  {isOver && (
                    <div style={{ background:`${T.red}12`, border:`1px solid ${T.red}25`, borderRadius:8, padding:'6px 10px', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
                      <AlertCircle size={12} color={T.red}/>
                      <span style={{ color:T.red, fontSize:11, fontWeight:600 }}>
                        {((mTotal/avg-1)*100).toFixed(0)}% above family avg
                      </span>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div style={{ display:'flex', gap:8 }}>
                    <button
                      onClick={e => { e.stopPropagation(); openQuickAdd(m.id) }}
                      style={{ flex:1, padding:'7px 0', borderRadius:9, cursor:'pointer', background:`${color}18`, color, border:`1px solid ${color}35`, fontSize:12.5, fontWeight:600 }}
                    >
                      + Add Expense
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); setView(m.id) }}
                      style={{ flex:1, padding:'7px 0', borderRadius:9, cursor:'pointer', background:T.card2, color:T.sub, border:`1px solid ${T.border}`, fontSize:12.5 }}
                    >
                      View Details →
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); delMember(m.id) }}
                      style={{ padding:'7px 10px', borderRadius:9, cursor:'pointer', background:`${T.red}12`, color:T.red, border:`1px solid ${T.red}25`, display:'flex', alignItems:'center' }}
                    >
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>

          {/* ── Overspending Alert Banner ─────────────────────────────────── */}
          {overspenders.length > 0 && (
            <div style={{ background:`${T.red}08`, border:`1px solid ${T.red}25`, borderLeft:`4px solid ${T.red}`, borderRadius:14, padding:'18px 22px', marginBottom:22 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                <AlertCircle size={18} color={T.red}/>
                <h3 style={{ color:T.red, fontWeight:700, fontSize:14 }}>⚠️ Overspending Detected</h3>
              </div>
              {overspenders.map((m, i) => {
                const topCat = EXPENSE_CATS
                  .map(c => ({ ...c, t: expsOf(m.id).filter(e=>e.category===c.id).reduce((s,e)=>s+(+e.amount),0) }))
                  .sort((a,b) => b.t - a.t)[0]
                return (
                  <div key={m.id} style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom: i<overspenders.length-1?10:0 }}>
                    <span style={{ fontSize:20 }}>{m.emoji}</span>
                    <p style={{ color:T.sub, fontSize:13, lineHeight:1.7 }}>
                      <strong style={{ color:T.text }}>{m.name}</strong> is spending{' '}
                      <strong style={{ color:T.red }}>{fmt(m.total,currency)}</strong> —{' '}
                      <strong style={{ color:T.red }}>{((m.total/avg-1)*100).toFixed(0)}%</strong> above family average of {fmt(avg,currency)}.
                      {topCat?.t > 0 && (
                        <> Highest in <strong style={{ color:topCat.color }}>{topCat.icon} {topCat.label}</strong> ({fmt(topCat.t,currency)}).</>
                      )}
                    </p>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── Gemini AI Panel ───────────────────────────────────────────── */}
          <AIPanel members={familyMembers} familyExpenses={allExps} currency={currency}/>

          {/* ── Family Analytics ──────────────────────────────────────────── */}
          {grand > 0 && (
            <>
              {/* Chart switcher tabs */}
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
                <h3 style={{ color:T.text, fontWeight:700, fontSize:15, flex:1 }}>👨‍👩‍👧 Family Analytics</h3>
                {[
                  { id:'bar',     label:'Bar Chart',     icon:<BarChart3 size={13}/> },
                  { id:'pie',     label:'Pie Chart',     icon:<Target size={13}/> },
                  { id:'radar',   label:'Radar',         icon:<TrendingUp size={13}/> },
                  { id:'stacked', label:'Stacked',       icon:<Activity size={13}/> },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setChartTab(t.id)}
                    style={{
                      padding:'6px 14px', borderRadius:9, fontSize:12.5, cursor:'pointer',
                      display:'flex', alignItems:'center', gap:5,
                      background: chartTab===t.id ? T.primary : T.card,
                      color:      chartTab===t.id ? '#000' : T.sub,
                      border:     `1px solid ${chartTab===t.id ? T.primary : T.border}`,
                      fontWeight: chartTab===t.id ? 700 : 400,
                      transition:'all .15s',
                    }}
                  >
                    {t.icon}{t.label}
                  </button>
                ))}
              </div>

              {/* Bar & Pie — 2-col */}
              {(chartTab==='bar' || chartTab==='pie') && (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                  {/* Member spending comparison */}
                  <Card style={{ padding:22 }}>
                    <SectionTitle>Member Spending Comparison</SectionTitle>
                    {chartTab==='bar' ? (
                      <ResponsiveContainer width="100%" height={235}>
                        <BarChart data={memberBars} barCategoryGap="30%">
                          <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
                          <XAxis dataKey="name" stroke={T.muted} tick={{ fontSize:12 }}/>
                          <YAxis stroke={T.muted} tick={{ fontSize:10 }} width={58} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v}/>
                          <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Total']}/>
                          <Bar dataKey="total" radius={[6,6,0,0]}>
                            {memberBars.map((m,i) => <Cell key={i} fill={m.color}/>)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <ResponsiveContainer width="55%" height={215}>
                          <PieChart>
                            <Pie data={memberBars.map(m=>({...m,value:m.total}))} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value">
                              {memberBars.map((m,i) => <Cell key={i} fill={m.color}/>)}
                            </Pie>
                            <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Spend']}/>
                          </PieChart>
                        </ResponsiveContainer>
                        <div>
                          {memberBars.map((m,i) => (
                            <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                              <div style={{ width:10, height:10, borderRadius:'50%', background:m.color, flexShrink:0 }}/>
                              <span style={{ fontSize:14 }}>{m.emoji}</span>
                              <span style={{ color:T.sub, fontSize:13 }}>{m.name}</span>
                              <span style={{ color:T.text, fontWeight:700, fontSize:13 }}>{fmt(m.total,currency)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>

                  {/* Category breakdown */}
                  <Card style={{ padding:22 }}>
                    <SectionTitle>Family Category Breakdown</SectionTitle>
                    {chartTab==='bar' ? (
                      <ResponsiveContainer width="100%" height={235}>
                        <BarChart data={familyCatData} layout="vertical" barCategoryGap="20%">
                          <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false}/>
                          <XAxis type="number" stroke={T.muted} tick={{ fontSize:10 }} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v}/>
                          <YAxis type="category" dataKey="name" stroke={T.muted} tick={{ fontSize:11 }} width={72}/>
                          <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Amount']}/>
                          <Bar dataKey="value" radius={[0,5,5,0]}>
                            {familyCatData.map((c,i) => <Cell key={i} fill={c.color}/>)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <ResponsiveContainer width="55%" height={215}>
                          <PieChart>
                            <Pie data={familyCatData} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value">
                              {familyCatData.map((c,i) => <Cell key={i} fill={c.color}/>)}
                            </Pie>
                            <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'Amount']}/>
                          </PieChart>
                        </ResponsiveContainer>
                        <div>
                          {familyCatData.slice(0,8).map((c,i) => (
                            <div key={i} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:9 }}>
                              <div style={{ width:9, height:9, borderRadius:'50%', background:c.color, flexShrink:0 }}/>
                              <span style={{ color:T.sub, fontSize:12 }}>{c.icon} {c.name}</span>
                              <span style={{ color:T.text, fontWeight:700, fontSize:11 }}>{fmt(c.value,currency)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* Radar chart */}
              {chartTab==='radar' && radarData.length > 0 && (
                <Card style={{ padding:24, marginBottom:16 }}>
                  <SectionTitle>Category vs Member — Radar View</SectionTitle>
                  <p style={{ color:T.sub, fontSize:13, marginBottom:16 }}>See which member dominates which spending category at a glance.</p>
                  <ResponsiveContainer width="100%" height={320}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke={T.border}/>
                      <PolarAngleAxis dataKey="cat" tick={{ fill:T.sub, fontSize:11 }}/>
                      {familyMembers.map((m,i) => (
                        <Radar
                          key={m.id}
                          name={`${m.emoji} ${m.name}`}
                          dataKey={m.name.split(' ')[0]}
                          stroke={mc(i)}
                          fill={mc(i)}
                          fillOpacity={0.12}
                          strokeWidth={2}
                        />
                      ))}
                      <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'']}/>
                      <Legend wrapperStyle={{ color:T.sub, fontSize:12 }}/>
                    </RadarChart>
                  </ResponsiveContainer>
                </Card>
              )}

              {/* Stacked bar — who spends what per category */}
              {chartTab==='stacked' && stackedData.length > 0 && (
                <Card style={{ padding:24, marginBottom:16 }}>
                  <SectionTitle>Category Spend — All Members Side by Side</SectionTitle>
                  <p style={{ color:T.sub, fontSize:13, marginBottom:18 }}>Exactly who is spending what in each category.</p>
                  <ResponsiveContainer width="100%" height={290}>
                    <BarChart data={stackedData} barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke={T.border}/>
                      <XAxis dataKey="cat" stroke={T.muted} tick={{ fontSize:10 }}/>
                      <YAxis stroke={T.muted} tick={{ fontSize:10 }} width={58} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}K`:v}/>
                      <Tooltip contentStyle={TTS} formatter={v=>[fmt(v,currency),'']}/>
                      <Legend wrapperStyle={{ color:T.sub, fontSize:12 }}/>
                      {familyMembers.map((m,i) => (
                        <Bar
                          key={m.id}
                          dataKey={m.name.split(' ')[0]}
                          name={`${m.emoji} ${m.name.split(' ')[0]}`}
                          fill={mc(i)}
                          radius={[3,3,0,0]}
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              )}
            </>
          )}

          {/* ── Recent All-Family Transactions ────────────────────────────── */}
          {grand > 0 && (
            <Card style={{ overflow:'hidden' }}>
              <div style={{ padding:'16px 22px 14px', borderBottom:`1px solid ${T.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <SectionTitle>Recent Family Transactions</SectionTitle>
                <span style={{ color:T.muted, fontSize:12 }}>{allExps.length} total · Click row to view member</span>
              </div>
              {[...allExps].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,25).map((e,i,arr) => {
                const cat  = EXPENSE_CATS.find(c => c.id===e.category)
                const mem  = familyMembers.find(m => m.id===e.memberId)
                const mIdx = familyMembers.findIndex(m => m.id===e.memberId)
                return (
                  <div
                    key={e.id}
                    style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'11px 22px', borderBottom: i<arr.length-1?`1px solid ${T.border}`:'none', transition:'background .12s', cursor:'pointer' }}
                    onMouseEnter={ev => ev.currentTarget.style.background = T.card2}
                    onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                    onClick={() => mem && setView(mem.id)}
                  >
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ width:40, height:40, borderRadius:12, background:`${cat?.color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
                        {cat?.icon||'💰'}
                      </div>
                      <div>
                        <p style={{ color:T.text, fontWeight:500, fontSize:13 }}>{e.notes||cat?.label||'Expense'}</p>
                        <div style={{ display:'flex', alignItems:'center', gap:7, marginTop:2 }}>
                          <span style={{ fontSize:13 }}>{mem?.emoji}</span>
                          <span style={{ color:mc(mIdx), fontSize:12, fontWeight:600 }}>{mem?.name}</span>
                          <span style={{ color:T.muted, fontSize:11 }}>· {e.date} · {cat?.label}</span>
                        </div>
                      </div>
                    </div>
                    <span style={{ color:T.red, fontWeight:700, fontSize:14 }}>-{fmt(e.amount,currency)}</span>
                  </div>
                )
              })}
            </Card>
          )}
        </>
      )}

      {/* ── Modals ──────────────────────────────────────────────────────── */}
      {addMember && (
        <MemberModal
          form={memberForm}
          setForm={setMemberForm}
          onSave={saveMember}
          onClose={() => setAddMember(false)}
        />
      )}
      {addExpOpen && (
        <ExpenseModal
          form={expForm}
          setForm={setExpForm}
          onSave={saveQuickExp}
          onClose={() => setAddExpOpen(false)}
          isEdit={false}
          members={familyMembers}
          currency={currency}
        />
      )}
    </div>
  )
}
