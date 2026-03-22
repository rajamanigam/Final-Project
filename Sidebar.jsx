import {
  LayoutDashboard, ArrowDownLeft, ArrowUpRight, CreditCard,
  PiggyBank, Zap, Calendar, Users, BarChart3, MessageSquare,
  Settings, Wallet, Menu, LogOut, Bell,
} from 'lucide-react'
import { T } from '../constants'

const ICONS = {
  LayoutDashboard, ArrowDownLeft, ArrowUpRight, CreditCard,
  PiggyBank, Zap, Calendar, Users, BarChart3, MessageSquare, Settings,
}

const NAV = [
  { id: 'dashboard', label: 'Dashboard',    icon: 'LayoutDashboard' },
  { id: 'expenses',  label: 'Expenses',     icon: 'ArrowDownLeft'   },
  { id: 'income',    label: 'Income',       icon: 'ArrowUpRight'    },
  { id: 'emi',       label: 'EMI Tracker',  icon: 'CreditCard'      },
  { id: 'loans',     label: 'Loans',        icon: 'PiggyBank'       },
  { id: 'insights',  label: 'AI Insights',  icon: 'Zap'             },
  { id: 'calendar',  label: 'Calendar',     icon: 'Calendar'        },
  { id: 'family',    label: 'Family',       icon: 'Users'           },
  { id: 'analytics', label: 'Analytics',    icon: 'BarChart3'       },
  { id: 'chat',      label: 'AI Assistant', icon: 'MessageSquare'   },
  { id: 'settings',  label: 'Settings',     icon: 'Settings'        },
]

export default function Sidebar({ page, setPage, user, onLogout, collapsed, setCollapsed, pendingEMI, pendingLoans }) {
  const badges = { emi: pendingEMI, loans: pendingLoans }

  return (
    <div style={{
      width: collapsed ? 66 : 238,
      background: T.surface,
      borderRight: `1px solid ${T.border}`,
      display: 'flex',
      flexDirection: 'column',
      transition: 'width .22s cubic-bezier(.4,0,.2,1)',
      flexShrink: 0,
      overflow: 'hidden',
      position: 'relative',
      zIndex: 10,
    }}>

      {/* Logo */}
      <div style={{
        padding: '16px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: `1px solid ${T.border}`,
        minHeight: 65,
      }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: `linear-gradient(135deg, ${T.primary}, #00aaff)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, boxShadow: `0 4px 14px ${T.primary}30`,
            }}>
              <Wallet size={18} color="#000" />
            </div>
            <span style={{ color: T.text, fontWeight: 800, fontSize: 17, letterSpacing: -0.6, whiteSpace: 'nowrap' }}>
              FinanceAI
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(p => !p)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: T.muted, padding: 4, display: 'flex',
            alignItems: 'center', flexShrink: 0,
          }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV.map(n => {
          const Icon = ICONS[n.icon]
          const active = page === n.id
          const badge = badges[n.id]
          return (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              title={collapsed ? n.label : ''}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: collapsed ? '10px' : '9px 10px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                borderRadius: 11,
                border: 'none',
                cursor: 'pointer',
                background: active ? T.primaryD : 'transparent',
                color: active ? T.primary : T.muted,
                marginBottom: 3,
                transition: 'all .15s',
                position: 'relative',
              }}
              onMouseEnter={e => {
                if (!active) {
                  e.currentTarget.style.background = 'rgba(255,255,255,.04)'
                  e.currentTarget.style.color = T.text
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = T.muted
                }
              }}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              {!collapsed && (
                <span style={{ fontSize: 13.5, fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', flex: 1, textAlign: 'left' }}>
                  {n.label}
                </span>
              )}
              {!collapsed && badge > 0 && (
                <span style={{
                  background: T.red, color: '#fff',
                  fontSize: 10, fontWeight: 700,
                  padding: '1px 7px', borderRadius: 10,
                }}>
                  {badge}
                </span>
              )}
              {collapsed && badge > 0 && (
                <div style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 8, height: 8, borderRadius: '50%',
                  background: T.red,
                }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* User */}
      <div style={{ padding: '10px 8px', borderTop: `1px solid ${T.border}` }}>
        {!collapsed && (
          <div style={{
            padding: '8px 10px', marginBottom: 4,
            background: T.card, borderRadius: 10,
          }}>
            <p style={{ color: T.text, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name}
            </p>
            <p style={{ color: T.muted, fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
              {user?.email}
            </p>
          </div>
        )}
        <button
          onClick={onLogout}
          title="Sign Out"
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            gap: 11, justifyContent: collapsed ? 'center' : 'flex-start',
            padding: '9px 10px', borderRadius: 10, border: 'none',
            cursor: 'pointer', background: 'transparent', color: T.red,
            transition: 'background .15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = `${T.red}12`}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <LogOut size={17} style={{ flexShrink: 0 }} />
          {!collapsed && <span style={{ fontSize: 13.5, whiteSpace: 'nowrap' }}>Sign Out</span>}
        </button>
      </div>
    </div>
  )
}
