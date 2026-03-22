import { useState } from 'react'
import { Wallet, Eye, EyeOff, Mail, Lock, User, Globe } from 'lucide-react'
import { T, CURRENCIES, COUNTRIES } from '../constants'

export default function AuthPage({ onLogin }) {
  const [mode, setMode]   = useState('login')
  const [showP, setShowP] = useState(false)
  const [err, setErr]     = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm]   = useState({
    name: '', email: '', password: '', currency: '₹', country: 'India',
  })

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const submit = () => {
    if (!form.email || !form.password) { setErr('Please fill all required fields'); return }
    if (mode === 'register' && !form.name) { setErr('Please enter your name'); return }
    if (form.password.length < 4) { setErr('Password must be at least 4 characters'); return }
    setErr('')
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      onLogin({
        name:     form.name || form.email.split('@')[0],
        email:    form.email,
        currency: form.currency,
        country:  form.country,
      })
    }, 600)
  }

  const inputStyle = {
    width: '100%', background: T.bg,
    border: `1.5px solid ${T.border}`,
    borderRadius: 11, padding: '11px 14px 11px 40px',
    color: T.text, fontSize: 14, boxSizing: 'border-box',
    transition: 'border-color .2s', fontFamily: 'inherit',
  }

  return (
    <div style={{
      minHeight: '100vh', background: T.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20, position: 'relative', overflow: 'hidden',
    }}>
      {/* BG glows */}
      <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${T.primary}07 0%, transparent 70%)`, top: -200, left: -200, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${T.accent}06 0%, transparent 70%)`, bottom: -100, right: -100, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, #00aaff05 0%, transparent 70%)`, top: '40%', right: '20%', pointerEvents: 'none' }} />

      <div className="animate-fadeUp" style={{ width: '100%', maxWidth: 420, position: 'relative' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 72, height: 72, borderRadius: 22,
            background: `linear-gradient(135deg, ${T.primary}, #00aaff)`,
            marginBottom: 20, boxShadow: `0 12px 48px ${T.primary}35`,
          }}>
            <Wallet size={34} color="#000" />
          </div>
          <h1 style={{ color: T.text, fontSize: 32, fontWeight: 800, letterSpacing: -1, marginBottom: 8 }}>FinanceAI</h1>
          <p style={{ color: T.sub, fontSize: 15 }}>Your intelligent money manager</p>
        </div>

        {/* Card */}
        <div style={{
          background: T.surface, border: `1px solid ${T.borderLt}`,
          borderRadius: 24, padding: '32px 30px',
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: T.bg, borderRadius: 13, padding: 4, marginBottom: 28 }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setErr('') }}
                style={{
                  flex: 1, padding: '9px 0', borderRadius: 10,
                  fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  background: mode === m ? T.card : 'transparent',
                  color: mode === m ? T.text : T.muted,
                  border: 'none', transition: 'all .2s',
                  boxShadow: mode === m ? `0 2px 8px rgba(0,0,0,.2)` : 'none',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Fields */}
          {mode === 'register' && (
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <User size={15} color={T.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                placeholder="Full Name"
                value={form.name}
                onChange={f('name')}
                onFocus={e => e.target.style.borderColor = T.primary}
                onBlur={e => e.target.style.borderColor = T.border}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Mail size={15} color={T.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={f('email')}
              onFocus={e => e.target.style.borderColor = T.primary}
              onBlur={e => e.target.style.borderColor = T.border}
              style={inputStyle}
            />
          </div>

          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Lock size={15} color={T.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type={showP ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={f('password')}
              onFocus={e => e.target.style.borderColor = T.primary}
              onBlur={e => e.target.style.borderColor = T.border}
              onKeyDown={e => e.key === 'Enter' && submit()}
              style={{ ...inputStyle, paddingRight: 44 }}
            />
            <button
              onClick={() => setShowP(p => !p)}
              style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: T.muted }}
            >
              {showP ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {mode === 'register' && (
            <>
              <div style={{ position: 'relative', marginBottom: 16 }}>
                <Globe size={15} color={T.muted} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', zIndex: 1 }} />
                <select
                  value={form.country}
                  onChange={f('country')}
                  onFocus={e => e.target.style.borderColor = T.primary}
                  onBlur={e => e.target.style.borderColor = T.border}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <p style={{ color: T.sub, fontSize: 12.5, marginBottom: 8, textTransform: 'uppercase', letterSpacing: .5, fontWeight: 500 }}>Default Currency</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {CURRENCIES.slice(0, 5).map(c => (
                    <button
                      key={c.symbol}
                      onClick={() => setForm(p => ({ ...p, currency: c.symbol }))}
                      style={{
                        padding: '6px 16px', borderRadius: 9, fontSize: 14, fontWeight: 700,
                        cursor: 'pointer', transition: 'all .15s',
                        background: form.currency === c.symbol ? T.primary : T.card,
                        color: form.currency === c.symbol ? '#000' : T.sub,
                        border: `1.5px solid ${form.currency === c.symbol ? T.primary : T.border}`,
                      }}
                    >
                      {c.symbol}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {err && (
            <div style={{ background: `${T.red}12`, border: `1px solid ${T.red}35`, borderRadius: 10, padding: '10px 14px', marginBottom: 16 }}>
              <p style={{ color: T.red, fontSize: 13 }}>⚠️ {err}</p>
            </div>
          )}

          <button
            onClick={submit}
            disabled={loading}
            style={{
              width: '100%', padding: '13px 0', borderRadius: 13,
              background: loading ? T.muted : `linear-gradient(135deg, ${T.primary}, #00aaff)`,
              color: '#000', fontWeight: 800, fontSize: 15,
              border: 'none', cursor: loading ? 'wait' : 'pointer',
              boxShadow: loading ? 'none' : `0 6px 24px ${T.primary}30`,
              letterSpacing: .2, transition: 'all .2s', marginTop: 4,
            }}
          >
            {loading ? '⏳ Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>

          {mode === 'login' && (
            <p style={{ color: T.muted, fontSize: 12.5, textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
              Demo mode: enter any email + password (min 4 chars)
            </p>
          )}
        </div>

        {/* Features preview */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 28, flexWrap: 'wrap' }}>
          {['💰 Smart Tracking', '🤖 AI Insights', '📊 Analytics', '🔒 Secure'].map(f => (
            <span key={f} style={{ color: T.muted, fontSize: 12 }}>{f}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
