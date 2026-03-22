import { X } from 'lucide-react'
import { T } from '../../constants'

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, style = {}, className = '', glow, onClick }) {
  return (
    <div
      onClick={onClick}
      className={className}
      style={{
        background: T.card,
        border: `1px solid ${glow || T.border}`,
        borderRadius: 16,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color, icon: Icon, delay = 0 }) {
  return (
    <div
      className="animate-fadeUp"
      style={{
        animationDelay: `${delay}s`,
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 16,
        padding: '20px 22px',
        transition: 'border-color .2s, transform .2s',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = color
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = T.border
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: T.sub, fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: .6 }}>{label}</p>
          <p style={{ color: T.text, fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>{value}</p>
          {sub && <p style={{ color: color, fontSize: 12, marginTop: 5, fontWeight: 500 }}>{sub}</p>}
        </div>
        <div style={{
          background: `${color}18`,
          borderRadius: 12,
          padding: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `1px solid ${color}25`,
        }}>
          <Icon size={20} color={color} />
        </div>
      </div>
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="animate-fadeIn"
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="animate-fadeUp"
        style={{
          background: T.surface,
          border: `1px solid ${T.borderLt}`,
          borderRadius: 22,
          padding: '24px 20px',
          width: '100%',
          maxWidth: wide ? 580 : 460,
          maxHeight: 'calc(100vh - 40px)',
          overflowY: 'auto',
          margin: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ color: T.text, fontSize: 18, fontWeight: 700 }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              background: T.card, border: `1px solid ${T.border}`,
              borderRadius: 8, cursor: 'pointer', color: T.sub,
              padding: 6, display: 'flex', alignItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Field ────────────────────────────────────────────────────────────────────
export function Field({ label, hint, style: s = {}, ...props }) {
  return (
    <div style={{ marginBottom: 16, ...s }}>
      {label && (
        <label style={{ color: T.sub, fontSize: 12.5, display: 'block', marginBottom: 7, fontWeight: 500, textTransform: 'uppercase', letterSpacing: .5 }}>
          {label}
        </label>
      )}
      <input
        onFocus={e => e.target.style.borderColor = T.primary}
        onBlur={e => e.target.style.borderColor = T.border}
        style={{
          width: '100%', background: T.bg,
          border: `1.5px solid ${T.border}`,
          borderRadius: 11, padding: '10px 14px',
          color: T.text, fontSize: 14, transition: 'border-color .2s',
          boxSizing: 'border-box',
        }}
        {...props}
      />
      {hint && <p style={{ color: T.muted, fontSize: 11.5, marginTop: 5 }}>{hint}</p>}
    </div>
  )
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ color: T.sub, fontSize: 12.5, display: 'block', marginBottom: 7, fontWeight: 500, textTransform: 'uppercase', letterSpacing: .5 }}>
          {label}
        </label>
      )}
      <textarea
        onFocus={e => e.target.style.borderColor = T.primary}
        onBlur={e => e.target.style.borderColor = T.border}
        style={{
          width: '100%', background: T.bg,
          border: `1.5px solid ${T.border}`,
          borderRadius: 11, padding: '10px 14px',
          color: T.text, fontSize: 14, transition: 'border-color .2s',
          boxSizing: 'border-box', resize: 'vertical', minHeight: 80,
          fontFamily: 'inherit',
        }}
        {...props}
      />
    </div>
  )
}

// ─── Select ───────────────────────────────────────────────────────────────────
export function Select({ label, options, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ color: T.sub, fontSize: 12.5, display: 'block', marginBottom: 7, fontWeight: 500, textTransform: 'uppercase', letterSpacing: .5 }}>
          {label}
        </label>
      )}
      <select
        onFocus={e => e.target.style.borderColor = T.primary}
        onBlur={e => e.target.style.borderColor = T.border}
        style={{
          width: '100%', background: T.bg,
          border: `1.5px solid ${T.border}`,
          borderRadius: 11, padding: '10px 14px',
          color: T.text, fontSize: 14, transition: 'border-color .2s',
          boxSizing: 'border-box', cursor: 'pointer',
        }}
        {...props}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────
const BTN_VARIANTS = {
  primary: { background: T.primary, color: '#000', border: 'none', fontWeight: 700 },
  ghost: { background: 'transparent', color: T.sub, border: `1px solid ${T.border}`, fontWeight: 500 },
  danger: { background: `${T.red}18`, color: T.red, border: `1px solid ${T.red}40`, fontWeight: 600 },
  success: { background: `${T.green}18`, color: T.green, border: `1px solid ${T.green}40`, fontWeight: 600 },
  accent: { background: `${T.accent}22`, color: T.accent, border: `1px solid ${T.accent}40`, fontWeight: 600 },
}

export function Btn({ children, variant = 'primary', style: s = {}, disabled, ...props }) {
  return (
    <button
      disabled={disabled}
      style={{
        ...BTN_VARIANTS[variant],
        borderRadius: 11, padding: '10px 20px',
        fontSize: 14, cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        transition: 'all .15s', lineHeight: 1, opacity: disabled ? .5 : 1,
        ...s,
      }}
      {...props}
    >
      {children}
    </button>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: `${color}22`, color, border: `1px solid ${color}35`,
    }}>
      {children}
    </span>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function Empty({ icon: Icon, title, desc }) {
  const { BarChart3 } = { BarChart3: null }
  return (
    <div style={{ padding: '56px 24px', textAlign: 'center' }}>
      <div style={{
        width: 64, height: 64, borderRadius: 20,
        background: 'rgba(255,255,255,.04)', border: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 16px', fontSize: 28,
      }}>
        {typeof Icon === 'string' ? Icon : Icon ? <Icon size={26} color={T.muted} /> : '📊'}
      </div>
      <p style={{ color: T.text, fontWeight: 600, fontSize: 15, marginBottom: 8 }}>{title || 'Nothing here yet'}</p>
      <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.6 }}>{desc || 'Add entries to get started'}</p>
    </div>
  )
}

// ─── PageHeader ───────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="animate-fadeUp" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 26 }}>
      <div>
        <h1 style={{ color: T.text, fontSize: 26, fontWeight: 800, letterSpacing: -0.7 }}>{title}</h1>
        {subtitle && <p style={{ color: T.sub, fontSize: 14, marginTop: 5 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────
export function SectionTitle({ children }) {
  return (
    <h3 style={{ color: T.text, fontWeight: 700, fontSize: 15, marginBottom: 18 }}>{children}</h3>
  )
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', marginBottom: 14 }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 42, height: 24, borderRadius: 12,
          background: checked ? T.primary : T.border,
          position: 'relative', transition: 'background .2s', flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: checked ? 21 : 3,
          width: 18, height: 18, borderRadius: '50%',
          background: '#fff', transition: 'left .2s',
          boxShadow: '0 1px 4px rgba(0,0,0,.3)',
        }} />
      </div>
      {label && <span style={{ color: T.sub, fontSize: 14 }}>{label}</span>}
    </label>
  )
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color = T.primary, height = 8 }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div style={{ background: T.border, borderRadius: height, height, overflow: 'hidden' }}>
      <div style={{
        width: `${pct}%`, height: '100%',
        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        borderRadius: height, transition: 'width .5s ease',
      }} />
    </div>
  )
}

// ─── Divider ─────────────────────────────────────────────────────────────────
export function Divider({ style: s = {} }) {
  return <div style={{ height: 1, background: T.border, margin: '16px 0', ...s }} />
}
