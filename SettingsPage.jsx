import { useState } from 'react'
import { CheckCircle, User, Palette, Bell, Info, Shield } from 'lucide-react'
import { T, CURRENCIES, COUNTRIES } from '../constants'
import { Card, Field, Select, Btn, PageHeader, Divider } from '../components/ui'

export default function SettingsPage({ user, setUser, currency, setCurrency }) {
  const [form, setForm]   = useState({ name: user?.name || '', email: user?.email || '', country: user?.country || 'India' })
  const [saved, setSaved] = useState(false)

  const saveProfile = () => {
    setUser(p => ({ ...p, ...form }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const SectionCard = ({ icon: Icon, title, children }) => (
    <Card style={{ padding: 26, marginBottom: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: T.primaryD, border: `1px solid ${T.primary}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={T.primary} />
        </div>
        <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15 }}>{title}</h3>
      </div>
      {children}
    </Card>
  )

  return (
    <div style={{ maxWidth: 600 }}>
      <PageHeader title="Settings" subtitle="Manage your profile and preferences" />

      {/* Profile */}
      <SectionCard icon={User} title="Profile">
        <Field
          label="Full Name"
          placeholder="Your full name"
          value={form.name}
          onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
        />
        <Field
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
        />
        <Select
          label="Country"
          value={form.country}
          onChange={e => setForm(p => ({ ...p, country: e.target.value }))}
          options={COUNTRIES.map(c => ({ value: c, label: c }))}
        />
        <Btn onClick={saveProfile}>
          {saved ? <><CheckCircle size={15} />Profile Saved!</> : 'Save Profile'}
        </Btn>
      </SectionCard>

      {/* Currency */}
      <SectionCard icon={Palette} title="Default Currency">
        <p style={{ color: T.sub, fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>
          Select your default currency. This will be applied across all pages.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {CURRENCIES.map(c => (
            <button
              key={c.symbol}
              onClick={() => setCurrency(c.symbol)}
              style={{
                padding: '10px 18px', borderRadius: 11, cursor: 'pointer',
                background: currency === c.symbol ? T.primary : T.bg,
                color: currency === c.symbol ? '#000' : T.sub,
                border: `1.5px solid ${currency === c.symbol ? T.primary : T.border}`,
                fontWeight: currency === c.symbol ? 700 : 400,
                fontSize: 14, transition: 'all .15s',
              }}
            >
              {c.symbol}
              <span style={{ fontSize: 11, display: 'block', marginTop: 2, fontWeight: 400 }}>{c.code}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      {/* AI Config */}
      <SectionCard icon={Shield} title="AI Assistant">
        <div style={{ background: `${T.green}10`, border: `1px solid ${T.green}30`, borderRadius: 12, padding: '14px 18px', marginBottom: 16 }}>
          <p style={{ color: T.green, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>✓ Gemini AI Active</p>
          <p style={{ color: T.sub, fontSize: 12, lineHeight: 1.6 }}>
            Your AI assistant is powered by Google Gemini 2.0 Flash and has access to your financial data for personalized insights.
          </p>
        </div>
        <p style={{ color: T.muted, fontSize: 12, lineHeight: 1.6 }}>
          The AI processes your data in real-time to provide personalized financial advice. No data is stored on external servers.
        </p>
      </SectionCard>

      {/* About */}
      <SectionCard icon={Info} title="About FinanceAI">
        <div style={{ display: 'grid', gap: 12 }}>
          {[
            { label: 'Version',       value: '1.0.0' },
            { label: 'AI Model',      value: 'Gemini 2.0 Flash' },
            { label: 'Data Storage',  value: 'Local (your device)' },
            { label: 'Framework',     value: 'React + Vite' },
            { label: 'Charts',        value: 'Recharts' },
          ].map(row => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${T.border}` }}>
              <span style={{ color: T.sub, fontSize: 13 }}>{row.label}</span>
              <span style={{ color: T.text, fontSize: 13, fontWeight: 500 }}>{row.value}</span>
            </div>
          ))}
        </div>
        <p style={{ color: T.muted, fontSize: 12, marginTop: 16, lineHeight: 1.6 }}>
          FinanceAI stores all your data locally in your browser. Your financial information never leaves your device (except for AI queries sent to Gemini).
        </p>
      </SectionCard>

      {/* Danger zone */}
      <Card style={{ padding: 26, border: `1px solid ${T.red}25` }}>
        <h3 style={{ color: T.red, fontWeight: 700, fontSize: 15, marginBottom: 12 }}>⚠️ Data Management</h3>
        <p style={{ color: T.sub, fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>
          Clearing all data will permanently delete all your expenses, income, EMIs, loans, and other records. This cannot be undone.
        </p>
        <Btn
          variant="danger"
          onClick={() => {
            if (window.confirm('Are you sure? This will delete ALL your financial data permanently.')) {
              localStorage.removeItem('financeai_v1')
              window.location.reload()
            }
          }}
        >
          Clear All Data
        </Btn>
      </Card>
    </div>
  )
}
