import { useState, useEffect, useRef } from 'react'
import { Send, Bot, Sparkles, RefreshCw } from 'lucide-react'
import { T, EXPENSE_CATS } from '../constants'
import { fmt } from '../hooks/useStorage'

// ── Gemini API Key (integrated) ──────────────────────────────────────────────
const GEMINI_API_KEY = 'AIzaSyDnIFsRkAnOzIp65BAx08UaMcM9sj_I-Nk'
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`

const QUICK_PROMPTS = [
  { label: '📊 Analyze my spending',        text: 'Analyze my spending patterns and give me detailed insights.' },
  { label: '💡 How to save more?',           text: 'Based on my financial data, how can I increase my monthly savings?' },
  { label: '📅 Budget recommendation',       text: 'Create a monthly budget plan based on my income and spending habits.' },
  { label: '📈 Investment advice',           text: 'Given my savings rate and income, what investment options should I consider?' },
  { label: '⚠️ Spending warnings',           text: 'Which categories am I overspending on and by how much?' },
  { label: '🎯 Financial goals',             text: 'Help me set realistic financial goals based on my current data.' },
  { label: '💳 Debt strategy',               text: 'What\'s the best strategy to pay off my EMIs and loans faster?' },
  { label: '🔮 Future forecast',             text: 'Forecast my financial position for the next 6 months based on current trends.' },
]

function buildContext(expenses, incomes, emis, loans, currency) {
  const totalInc = incomes.reduce((s, i) => s + (+i.amount), 0)
  const totalExp = expenses.reduce((s, e) => s + (+e.amount), 0)
  const balance  = totalInc - totalExp
  const savRate  = totalInc > 0 ? ((totalInc - totalExp) / totalInc * 100).toFixed(1) : 0

  const catBreakdown = EXPENSE_CATS
    .map(c => {
      const t = expenses.filter(e => e.category === c.id).reduce((s, e) => s + (+e.amount), 0)
      return t > 0 ? `${c.label}: ${fmt(t, currency)} (${totalExp > 0 ? (t / totalExp * 100).toFixed(0) : 0}%)` : null
    })
    .filter(Boolean)
    .join(', ')

  const pendingEMIs  = emis.filter(e => e.status === 'pending')
  const emiTotal     = pendingEMIs.reduce((s, e) => s + (+e.amount), 0)
  const loanTotal    = loans.reduce((s, l) => s + Math.max(0, (+l.totalAmount || 0) - (+l.paidAmount || 0)), 0)
  const avgMonthly   = totalExp / Math.max(1, new Date().getMonth() + 1)

  return `
USER FINANCIAL PROFILE (${new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}):
- Total Income: ${fmt(totalInc, currency)} | Total Expenses: ${fmt(totalExp, currency)} | Net Balance: ${fmt(balance, currency)}
- Savings Rate: ${savRate}% (target: 20%+)
- Average Monthly Spending: ${fmt(avgMonthly, currency)}
- Currency: ${currency}
- Expense Breakdown: ${catBreakdown || 'No expenses recorded yet'}
- Pending EMIs: ${pendingEMIs.length} totalling ${fmt(emiTotal, currency)}/month
- Outstanding Loan Balance: ${fmt(loanTotal, currency)}
- Total transactions: ${expenses.length} expenses, ${incomes.length} income entries
`.trim()
}

export default function ChatPage({ expenses, incomes, emis, loans, currency }) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: `👋 Hello! I'm your **FinanceAI Assistant**, powered by Google Gemini.\n\nI have full access to your financial data and can help you:\n• 📊 Analyze spending patterns\n• 💰 Optimize your budget\n• 🎯 Set financial goals\n• 📈 Investment guidance\n• 💡 Smart saving tips\n\nWhat would you like to know about your finances?`,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const q = (text || input).trim()
    if (!q || loading) return

    setInput('')
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    setMessages(p => [...p, { role: 'user', text: q, time }])
    setLoading(true)

    const context = buildContext(expenses, incomes, emis, loans, currency)

    const systemPrompt = `You are FinanceAI, a brilliant and friendly personal financial advisor assistant. You have access to the user's real financial data shown below. Provide clear, actionable, personalized advice. Be concise but thorough. Use bullet points and emojis when helpful. Format numbers clearly. Always refer to actual data when relevant.

${context}

Guidelines:
- Always ground advice in the user's actual numbers
- Be encouraging but honest about problems
- Give specific, actionable steps
- Keep responses focused and under 300 words unless asked for more detail
- Use Indian financial context (SIP, mutual funds, FD etc.) when relevant`

    try {
      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{
                text: `${systemPrompt}\n\nUser question: ${q}`
              }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800,
          },
        }),
      })

      const data = await response.json()

      if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const reply = data.candidates[0].content.parts[0].text
        setMessages(p => [...p, {
          role: 'ai',
          text: reply,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        }])
      } else if (data?.error) {
        throw new Error(data.error.message || 'API error')
      } else {
        throw new Error('No response from Gemini')
      }
    } catch (err) {
      setMessages(p => [...p, {
        role: 'ai',
        text: `⚠️ Sorry, I couldn't connect to Gemini right now.\n\nError: ${err.message}\n\nPlease check your internet connection and try again.`,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        error: true,
      }])
    }

    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const clearChat = () => {
    setMessages([{
      role: 'ai',
      text: `Chat cleared! 🔄 I still have your financial data loaded. What would you like to know?`,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    }])
  }

  // Simple markdown-ish renderer
  const renderText = (text) => {
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, (_, t) => `<strong style="color:${T.primary};font-weight:700">${t}</strong>`)
      return (
        <p key={i} style={{ marginBottom: line === '' ? 8 : 4, lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: bold || '&nbsp;' }} />
      )
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div style={{ marginBottom: 16, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 11,
              background: `linear-gradient(135deg, ${T.primary}, ${T.accent})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot size={18} color="#fff" />
            </div>
            <h1 style={{ color: T.text, fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>AI Financial Assistant</h1>
            <span style={{ background: `${T.green}20`, color: T.green, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 10, border: `1px solid ${T.green}35` }}>
              ● Live
            </span>
          </div>
          <p style={{ color: T.sub, fontSize: 13 }}>Powered by Google Gemini · Analyzes your real financial data</p>
        </div>
        <button
          onClick={clearChat}
          style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 9, cursor: 'pointer', color: T.muted, padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}
        >
          <RefreshCw size={13} />Clear
        </button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        background: T.card, border: `1px solid ${T.border}`,
        borderRadius: 16, padding: 20, marginBottom: 12,
        display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0,
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
            {msg.role === 'ai' && (
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: `linear-gradient(135deg, ${T.primary}30, ${T.accent}30)`,
                border: `1px solid ${T.primary}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, marginBottom: 18,
              }}>
                <Sparkles size={14} color={T.primary} />
              </div>
            )}
            <div style={{ maxWidth: '76%' }}>
              <div style={{
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user' ? T.primary : msg.error ? `${T.red}15` : T.card2,
                color: msg.role === 'user' ? '#000' : T.text,
                fontSize: 14, lineHeight: 1.65,
                border: msg.role === 'ai' ? `1px solid ${msg.error ? T.red + '30' : T.border}` : 'none',
              }}>
                {msg.role === 'user'
                  ? <p style={{ margin: 0 }}>{msg.text}</p>
                  : renderText(msg.text)
                }
              </div>
              <p style={{ color: T.muted, fontSize: 11, marginTop: 4, textAlign: msg.role === 'user' ? 'right' : 'left', paddingLeft: msg.role === 'ai' ? 4 : 0 }}>
                {msg.time}
              </p>
            </div>
            {msg.role === 'user' && (
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: T.card, border: `1px solid ${T.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, marginBottom: 18, fontSize: 16,
              }}>
                👤
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: `linear-gradient(135deg, ${T.primary}30, ${T.accent}30)`,
              border: `1px solid ${T.primary}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Sparkles size={14} color={T.primary} />
            </div>
            <div style={{
              padding: '14px 18px', borderRadius: '18px 18px 18px 4px',
              background: T.card2, border: `1px solid ${T.border}`,
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0, 1, 2].map(j => (
                <div key={j} style={{
                  width: 7, height: 7, borderRadius: '50%', background: T.primary,
                  animation: 'bounce 1.2s infinite',
                  animationDelay: `${j * 0.25}s`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick prompts */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 10, paddingBottom: 2, flexShrink: 0 }}>
        {QUICK_PROMPTS.map((q, i) => (
          <button
            key={i}
            onClick={() => sendMessage(q.text)}
            disabled={loading}
            style={{
              padding: '7px 14px', borderRadius: 20, fontSize: 12.5, cursor: loading ? 'not-allowed' : 'pointer',
              background: T.card, color: T.sub, border: `1px solid ${T.border}`,
              whiteSpace: 'nowrap', transition: 'all .15s', fontWeight: 500, opacity: loading ? .5 : 1,
            }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = T.primary; e.currentTarget.style.color = T.primary } }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.sub }}
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && !loading && sendMessage()}
          placeholder="Ask anything about your finances..."
          onFocus={e => e.target.style.borderColor = T.primary}
          onBlur={e => e.target.style.borderColor = T.border}
          style={{
            flex: 1, background: T.card, border: `1.5px solid ${T.border}`,
            borderRadius: 13, padding: '13px 18px', color: T.text,
            fontSize: 14, outline: 'none', transition: 'border-color .2s',
          }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{
            padding: '13px 22px', borderRadius: 13,
            background: input.trim() && !loading ? T.primary : T.border,
            border: 'none', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all .2s', boxShadow: input.trim() && !loading ? `0 4px 16px ${T.primary}30` : 'none',
          }}
        >
          <Send size={18} color={input.trim() && !loading ? '#000' : T.muted} />
        </button>
      </div>
    </div>
  )
}
