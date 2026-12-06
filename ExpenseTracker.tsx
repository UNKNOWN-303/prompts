import { useState } from 'react'

type Expense = { id: number; label: string; amount: number; category: string; date: string }

const CATS = ['Food', 'Transport', 'Books', 'Entertainment', 'Utilities', 'Other']
const CAT_COLORS: Record<string, string> = {
  Food: '#f59e0b', Transport: '#00d4ff', Books: '#7c5cfc',
  Entertainment: '#f43f5e', Utilities: '#22d3a0', Other: '#8b90a8',
}
const CAT_ICONS: Record<string, string> = {
  Food: '🍜', Transport: '🚌', Books: '📚', Entertainment: '🎮', Utilities: '💡', Other: '📦',
}

const INIT: Expense[] = [
  { id: 1, label: 'Weekly groceries', amount: 42.5, category: 'Food', date: 'Aug 10' },
  { id: 2, label: 'Algorithm Design textbook', amount: 65.0, category: 'Books', date: 'Aug 9' },
  { id: 3, label: 'Bus pass renewal', amount: 28.0, category: 'Transport', date: 'Aug 8' },
  { id: 4, label: 'Movie + snacks', amount: 18.5, category: 'Entertainment', date: 'Aug 7' },
  { id: 5, label: 'Campus café lunch x3', amount: 22.75, category: 'Food', date: 'Aug 6' },
  { id: 6, label: 'Spotify student plan', amount: 5.99, category: 'Entertainment', date: 'Aug 5' },
  { id: 7, label: 'Electricity split', amount: 34.0, category: 'Utilities', date: 'Aug 4' },
  { id: 8, label: 'Ramen takeout', amount: 14.0, category: 'Food', date: 'Aug 3' },
]

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>(INIT)
  const [form, setForm] = useState({ label: '', amount: '', category: 'Food' })
  const [showAdd, setShowAdd] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [editingLimits, setEditingLimits] = useState(false)
  const [monthlyLimit, setMonthlyLimit] = useState(300)
  const [dailyLimit, setDailyLimit] = useState(30)
  const [draftMonthly, setDraftMonthly] = useState(300)
  const [draftDaily, setDraftDaily] = useState(30)

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const left = monthlyLimit - total
  const pct = Math.min((total / monthlyLimit) * 100, 100)

  // Daily spend (today mock)
  const todaySpend = 14.0
  const dailyLeft = dailyLimit - todaySpend
  const dailyPct = Math.min((todaySpend / dailyLimit) * 100, 100)

  const byCategory = CATS.map(c => ({
    name: c, total: expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0),
    color: CAT_COLORS[c],
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total)

  function addExpense() {
    if (!form.label || !form.amount) return
    setExpenses(prev => [{
      id: Date.now(), label: form.label, amount: parseFloat(form.amount),
      category: form.category,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }, ...prev])
    setForm({ label: '', amount: '', category: 'Food' })
    setShowAdd(false)
  }

  function deleteExpense(id: number) {
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  function saveLimits() {
    setMonthlyLimit(draftMonthly)
    setDailyLimit(draftDaily)
    setEditingLimits(false)
  }

  const shown = activeFilter === 'All' ? expenses : expenses.filter(e => e.category === activeFilter)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 288px', gap: 16 }}>
      {/* Left */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Budget overview cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {/* Monthly */}
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: left < 0 ? '#f43f5e' : '#22d3a0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2 }}>MONTHLY BUDGET</div>
              <button onClick={() => { setDraftMonthly(monthlyLimit); setDraftDaily(dailyLimit); setEditingLimits(true) }} style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55', background: 'transparent', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#7c5cfc')} onMouseLeave={e => (e.currentTarget.style.color = '#3a3e55')}>✎ edit</button>
            </div>
            <div style={{ fontFamily: 'Outfit', fontSize: 26, fontWeight: 800, color: '#e8eaf0', marginBottom: 2 }}>
              ${total.toFixed(2)} <span style={{ fontSize: 13, fontWeight: 400, color: '#8b90a8' }}>/ ${monthlyLimit}</span>
            </div>
            <div style={{ background: '#16181f', borderRadius: 4, height: 6, overflow: 'hidden', marginBottom: 4 }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4, transition: 'width 0.5s', background: pct > 85 ? '#f43f5e' : pct > 65 ? '#f59e0b' : '#22d3a0' }} />
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: left >= 0 ? '#22d3a0' : '#f43f5e' }}>
              ${Math.abs(left).toFixed(2)} {left >= 0 ? 'remaining' : 'over budget!'}
            </div>
          </div>

          {/* Daily */}
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#f59e0b' }} />
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 10 }}>TODAY'S SPEND</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 26, fontWeight: 800, color: '#e8eaf0', marginBottom: 2 }}>
              ${todaySpend.toFixed(2)} <span style={{ fontSize: 13, fontWeight: 400, color: '#8b90a8' }}>/ ${dailyLimit}</span>
            </div>
            <div style={{ background: '#16181f', borderRadius: 4, height: 6, overflow: 'hidden', marginBottom: 4 }}>
              <div style={{ width: `${dailyPct}%`, height: '100%', borderRadius: 4, background: dailyPct > 85 ? '#f43f5e' : '#f59e0b' }} />
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: dailyLeft >= 0 ? '#f59e0b' : '#f43f5e' }}>
              ${Math.abs(dailyLeft).toFixed(2)} {dailyLeft >= 0 ? 'left today' : 'over daily limit'}
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '16px 20px', flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {['All', ...CATS].map(c => (
                <button key={c} onClick={() => setActiveFilter(c)} style={{
                  padding: '3px 8px', borderRadius: 4, border: 'none', cursor: 'pointer',
                  fontFamily: 'JetBrains Mono', fontSize: 8,
                  background: activeFilter === c ? (CAT_COLORS[c] || '#7c5cfc') : '#16181f',
                  color: activeFilter === c ? '#fff' : '#8b90a8',
                }}>{c.toUpperCase()}</button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} style={{
              background: '#f59e0b', border: 'none', borderRadius: 7, padding: '6px 12px',
              color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}>+ Add</button>
          </div>

          {showAdd && (
            <div style={{ background: '#16181f', border: '1px solid #f59e0b40', borderRadius: 10, padding: 12, marginBottom: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginBottom: 8 }}>
                <input value={form.label} onChange={e => setForm(p => ({ ...p, label: e.target.value }))} placeholder="Description"
                  style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
                <input value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="$0.00" type="number"
                  style={{ width: 85, background: '#111218', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px', color: '#f59e0b', fontFamily: 'JetBrains Mono', fontSize: 13, outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  style={{ flex: 1, background: '#111218', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }}>
                  {CATS.map(c => <option key={c}>{c}</option>)}
                </select>
                <button onClick={addExpense} style={{ background: '#f59e0b', border: 'none', borderRadius: 6, padding: '7px 14px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Add</button>
                <button onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12 }}>✕</button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {shown.map(e => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#16181f', borderRadius: 9, padding: '9px 12px' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${CAT_COLORS[e.category]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>{CAT_ICONS[e.category]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 500, color: '#e8eaf0' }}>{e.label}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: CAT_COLORS[e.category] }}>{e.category} · {e.date}</div>
                </div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: 700, color: '#e8eaf0' }}>${e.amount.toFixed(2)}</div>
                <button onClick={() => deleteExpense(e.id)} style={{ background: 'transparent', border: 'none', color: '#2a2d3e', cursor: 'pointer', fontSize: 11, padding: '2px 5px' }}
                  onMouseEnter={e2 => (e2.currentTarget.style.color = '#f43f5e')} onMouseLeave={e2 => (e2.currentTarget.style.color = '#2a2d3e')}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Category breakdown */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0', marginBottom: 16 }}>By Category</div>
          {byCategory.map(c => (
            <div key={c.name} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12 }}>{CAT_ICONS[c.name]}</span>
                  <span style={{ fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0' }}>{c.name}</span>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: c.color }}>${c.total.toFixed(2)}</span>
              </div>
              <div style={{ background: '#16181f', borderRadius: 3, height: 4, overflow: 'hidden' }}>
                <div style={{ width: `${(c.total / total) * 100}%`, height: '100%', background: c.color, borderRadius: 3 }} />
              </div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: '#8b90a8', marginTop: 2 }}>{((c.total / total) * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>

        {/* Tip */}
        <div style={{ background: '#f59e0b0a', border: '1px solid #f59e0b20', borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f59e0b', letterSpacing: 1, marginBottom: 5 }}>💡 TIP</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 12, color: '#8b90a8', lineHeight: 1.5 }}>
            {pct > 80
              ? "You're close to your monthly limit. Consider cutting back on entertainment this week."
              : `Good job! $${left.toFixed(0)} left this month. Daily limit: $${dailyLimit}.`}
          </div>
        </div>
      </div>

      {/* Edit Limits Modal */}
      {editingLimits && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setEditingLimits(false)}>
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28, width: 360 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#f59e0b', letterSpacing: 2, marginBottom: 4 }}>// BUDGET LIMITS</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 18, fontWeight: 800, color: '#e8eaf0', marginBottom: 22 }}>Set Your Limits</div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 6 }}>MONTHLY BUDGET ($)</div>
              <input type="number" value={draftMonthly} onChange={e => setDraftMonthly(Number(e.target.value))}
                style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '10px 14px', color: '#f59e0b', fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: 700, outline: 'none' }}
                onFocus={e => (e.target.style.borderColor = '#f59e0b')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
            </div>
            <div style={{ marginBottom: 22 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 6 }}>DAILY LIMIT ($)</div>
              <input type="number" value={draftDaily} onChange={e => setDraftDaily(Number(e.target.value))}
                style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '10px 14px', color: '#f59e0b', fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: 700, outline: 'none' }}
                onFocus={e => (e.target.style.borderColor = '#f59e0b')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={saveLimits} style={{ flex: 1, background: '#f59e0b', border: 'none', borderRadius: 9, padding: '11px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Save Limits</button>
              <button onClick={() => setEditingLimits(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '11px 16px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
