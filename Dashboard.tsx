import { useState } from 'react'

const UPCOMING_TODAY = [
  { subject: 'Data Structures', task: 'Assignment 3 submission', time: '11:00 AM', color: '#f59e0b', priority: 'HIGH' },
  { subject: 'Linear Algebra', task: 'Chapter 7 — Eigenvalues', time: '6:00 PM', color: '#7c5cfc', priority: 'HIGH' },
  { subject: 'Physics 101', task: 'Lab report writeup', time: '2:00 PM', color: '#00d4ff', priority: 'MED' },
]

const HABITS_TODAY = [
  { name: 'Morning Exercise', icon: '🏃', color: '#f43f5e', done: true },
  { name: 'Read 30 min', icon: '📖', color: '#7c5cfc', done: true },
  { name: 'Drink 2L Water', icon: '💧', color: '#00d4ff', done: false },
  { name: 'Meditate 10 min', icon: '🧘', color: '#fb923c', done: false },
  { name: 'Code for 1 hour', icon: '💻', color: '#f59e0b', done: true },
]

const STUDY_GOAL_HOURS = 6
const STUDY_DONE_HOURS = 2.5
const BUDGET_LIMIT = 300
const BUDGET_SPENT = 230.74

export default function Dashboard({ onNav }: { onNav: (v: string) => void }) {
  const [habits, setHabits] = useState(HABITS_TODAY)

  const habitsDone = habits.filter(h => h.done).length
  const habitsPct = Math.round((habitsDone / habits.length) * 100)
  const studyLeft = STUDY_GOAL_HOURS - STUDY_DONE_HOURS
  const budgetLeft = BUDGET_LIMIT - BUDGET_SPENT
  const budgetPct = (BUDGET_SPENT / BUDGET_LIMIT) * 100

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>

        {/* Study hours left */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#7c5cfc' }} />
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 8 }}>STUDY HOURS LEFT</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 6 }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 30, fontWeight: 800, color: '#7c5cfc', lineHeight: 1 }}>{studyLeft}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 4 }}>/ {STUDY_GOAL_HOURS}h goal</span>
          </div>
          <div style={{ background: '#16181f', borderRadius: 3, height: 4, overflow: 'hidden' }}>
            <div style={{ width: `${(STUDY_DONE_HOURS / STUDY_GOAL_HOURS) * 100}%`, height: '100%', background: '#7c5cfc', borderRadius: 3 }} />
          </div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', marginTop: 4 }}>{STUDY_DONE_HOURS}h done today</div>
          <button onClick={() => onNav('analysis')} style={{ marginTop: 8, background: 'transparent', border: 'none', fontFamily: 'JetBrains Mono', fontSize: 8, color: '#7c5cfc', cursor: 'pointer', padding: 0, letterSpacing: 1 }}>VIEW ANALYSIS →</button>
        </div>

        {/* Today's habits */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#22d3a0' }} />
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 8 }}>TODAY'S HABITS</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 6 }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 30, fontWeight: 800, color: '#22d3a0', lineHeight: 1 }}>{habitsDone}/{habits.length}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 4 }}>{habitsPct}%</span>
          </div>
          <div style={{ background: '#16181f', borderRadius: 3, height: 4, overflow: 'hidden' }}>
            <div style={{ width: `${habitsPct}%`, height: '100%', background: '#22d3a0', borderRadius: 3 }} />
          </div>
          <button onClick={() => onNav('habits')} style={{ marginTop: 12, background: 'transparent', border: 'none', fontFamily: 'JetBrains Mono', fontSize: 8, color: '#22d3a0', cursor: 'pointer', padding: 0, letterSpacing: 1 }}>VIEW HABITS →</button>
        </div>

        {/* Upcoming today */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#f59e0b' }} />
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 8 }}>TASKS DUE TODAY</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 8 }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 30, fontWeight: 800, color: '#f59e0b', lineHeight: 1 }}>{UPCOMING_TODAY.length}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 4 }}>tasks</span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {['HIGH','MED'].map(p => {
              const cnt = UPCOMING_TODAY.filter(t => t.priority === p).length
              const c = p === 'HIGH' ? '#f43f5e' : '#f59e0b'
              return cnt > 0 ? (
                <span key={p} style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: c, background: `${c}18`, padding: '2px 6px', borderRadius: 4 }}>
                  {cnt} {p}
                </span>
              ) : null
            })}
          </div>
          <button onClick={() => onNav('planner')} style={{ marginTop: 8, background: 'transparent', border: 'none', fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f59e0b', cursor: 'pointer', padding: 0, letterSpacing: 1 }}>OPEN PLANNER →</button>
        </div>

        {/* Budget left */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: budgetLeft < 50 ? '#f43f5e' : '#f43f5e' }} />
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 8 }}>BUDGET LEFT</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 6 }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 28, fontWeight: 800, color: budgetLeft < 50 ? '#f43f5e' : '#22d3a0', lineHeight: 1 }}>${budgetLeft.toFixed(0)}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 4 }}>of ${BUDGET_LIMIT}</span>
          </div>
          <div style={{ background: '#16181f', borderRadius: 3, height: 4, overflow: 'hidden' }}>
            <div style={{ width: `${budgetPct}%`, height: '100%', background: budgetPct > 85 ? '#f43f5e' : '#22d3a0', borderRadius: 3 }} />
          </div>
          <button onClick={() => onNav('expenses')} style={{ marginTop: 12, background: 'transparent', border: 'none', fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f43f5e', cursor: 'pointer', padding: 0, letterSpacing: 1 }}>VIEW EXPENSES →</button>
        </div>
      </div>

      {/* Middle row: Today's habits + Today's tasks */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Today's habit checklist */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0' }}>Today's Habits</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#22d3a0' }}>{habitsDone}/{habits.length} done</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {habits.map((h, i) => (
              <button key={h.name} onClick={() => setHabits(prev => prev.map((x, j) => j === i ? { ...x, done: !x.done } : x))} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                borderRadius: 9, border: `1px solid ${h.done ? `${h.color}30` : '#1e2030'}`,
                background: h.done ? `${h.color}08` : '#16181f',
                cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                  background: h.done ? h.color : 'transparent',
                  border: h.done ? 'none' : `2px solid #2a2d3e`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, color: '#0a0b0f', fontWeight: 700,
                }}>{h.done ? '✓' : ''}</div>
                <span style={{ fontSize: 13 }}>{h.icon}</span>
                <span style={{ fontFamily: 'Outfit', fontSize: 13, color: h.done ? '#8b90a8' : '#e8eaf0', textDecoration: h.done ? 'line-through' : 'none' }}>{h.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Today's tasks */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0' }}>Due Today</div>
            <button onClick={() => onNav('planner')} style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f59e0b', background: 'transparent', border: 'none', cursor: 'pointer', letterSpacing: 1 }}>ALL TASKS →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {UPCOMING_TODAY.map(t => (
              <div key={t.task} style={{
                display: 'flex', gap: 12, padding: '12px 14px',
                background: '#16181f', borderRadius: 10, borderLeft: `3px solid ${t.color}`,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: t.color, letterSpacing: 1, marginBottom: 4 }}>
                    {t.priority} · {t.subject.toUpperCase()}
                  </div>
                  <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 500, color: '#e8eaf0', marginBottom: 4 }}>{t.task}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>⏰ {t.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Study session quick start */}
      <div style={{ background: 'linear-gradient(135deg, #7c5cfc15, #00d4ff08)', border: '1px solid #7c5cfc30', borderRadius: 12, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 2, marginBottom: 4 }}>QUICK ACTIONS</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 16, fontWeight: 700, color: '#e8eaf0' }}>Ready to study? You have {studyLeft}h left today.</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => onNav('planner')} style={{ background: '#7c5cfc', border: 'none', borderRadius: 9, padding: '10px 18px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Start Session</button>
          <button onClick={() => onNav('quiz')} style={{ background: 'transparent', border: '1px solid #7c5cfc40', borderRadius: 9, padding: '10px 18px', color: '#7c5cfc', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer' }}>Take Quiz</button>
          <button onClick={() => onNav('notes')} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '10px 18px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer' }}>Open Notes</button>
        </div>
      </div>
    </div>
  )
}
