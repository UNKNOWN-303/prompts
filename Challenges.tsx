import { useState } from 'react'

type Challenge = {
  id: number; title: string; description: string; category: string; color: string; icon: string
  duration: string; xp: number; participants: string[]; progress: number; target: number; unit: string
  joined: boolean; completed: boolean; daysLeft: number
}

const INIT: Challenge[] = [
  { id: 1, title: '7-Day Study Streak', description: 'Study every day for 7 consecutive days. Consistency is key to mastering any subject.', category: 'Consistency', color: '#7c5cfc', icon: '🔥', duration: '7 days', xp: 500, participants: [], progress: 5, target: 7, unit: 'days', joined: true, completed: false, daysLeft: 2 },
  { id: 2, title: '30-Hour Reading Month', description: 'Read for a total of 30 hours this month. Includes textbooks, papers, or any educational material.', category: 'Study', color: '#f59e0b', icon: '📚', duration: '30 days', xp: 800, participants: [], progress: 18, target: 30, unit: 'hours', joined: true, completed: false, daysLeft: 14 },
  { id: 3, title: 'Zero Social Media Week', description: 'Stay off social media before 10AM for 7 days straight. Train your focus muscle.', category: 'Discipline', color: '#f43f5e', icon: '📵', duration: '7 days', xp: 400, participants: [], progress: 7, target: 7, unit: 'days', joined: false, completed: false, daysLeft: 5 },
  { id: 4, title: '100 Practice Problems', description: 'Solve 100 coding or math problems this semester. Track quality over quantity.', category: 'Skills', color: '#22d3a0', icon: '💻', duration: 'Semester', xp: 1200, participants: [], progress: 63, target: 100, unit: 'problems', joined: false, completed: false, daysLeft: 45 },
  { id: 5, title: 'Morning Exercise Warrior', description: 'Exercise every morning for 14 days. Even 15 minutes counts.', category: 'Health', color: '#fb923c', icon: '🏃', duration: '14 days', xp: 600, participants: [], progress: 14, target: 14, unit: 'days', joined: true, completed: true, daysLeft: 0 },
  { id: 6, title: 'Budget Master', description: 'Stay within your daily spending limit for 30 days. Every dollar saved is a lesson learned.', category: 'Finance', color: '#00d4ff', icon: '💰', duration: '30 days', xp: 700, participants: [], progress: 12, target: 30, unit: 'days', joined: false, completed: false, daysLeft: 18 },
]

const CAT_COLORS: Record<string, string> = {
  Consistency: '#7c5cfc', Study: '#f59e0b', Discipline: '#f43f5e',
  Skills: '#22d3a0', Health: '#fb923c', Finance: '#00d4ff',
}

const CATS = ['All', 'Consistency', 'Study', 'Discipline', 'Skills', 'Health', 'Finance']

export default function Challenges() {
  const [challenges, setChallenges] = useState<Challenge[]>(INIT)
  const [filter, setFilter] = useState('All')
  const [showCreate, setShowCreate] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newCat, setNewCat] = useState('Study')
  const [newTarget, setNewTarget] = useState(7)
  const [newUnit, setNewUnit] = useState('days')
  const [newXp, setNewXp] = useState(300)

  function toggleJoin(id: number) {
    setChallenges(prev => prev.map(c => c.id === id ? { ...c, joined: !c.joined } : c))
  }

  function addProgress(id: number, amt: number) {
    setChallenges(prev => prev.map(c => {
      if (c.id !== id) return c
      const np = Math.min(c.progress + amt, c.target)
      return { ...c, progress: np, completed: np >= c.target }
    }))
  }

  function createChallenge() {
    if (!newTitle.trim()) return
    const cats = Object.keys(CAT_COLORS)
    setChallenges(prev => [...prev, {
      id: Date.now(), title: newTitle, description: newDesc,
      category: newCat, color: CAT_COLORS[newCat] || '#7c5cfc',
      icon: '⚡', duration: `${newTarget} ${newUnit}`, xp: newXp,
      participants: [], progress: 0, target: newTarget, unit: newUnit,
      joined: true, completed: false, daysLeft: newTarget,
    }])
    setNewTitle(''); setNewDesc(''); setShowCreate(false)
  }

  const shown = filter === 'All' ? challenges : challenges.filter(c => c.category === filter)
  const joined = challenges.filter(c => c.joined)
  const totalXp = joined.filter(c => c.completed).reduce((s, c) => s + c.xp, 0)
  const activeCount = joined.filter(c => !c.completed).length

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Header stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { label: 'Active Challenges', value: activeCount, color: '#f43f5e' },
            { label: 'XP Earned', value: totalXp.toLocaleString(), color: '#f59e0b' },
            { label: 'Completed', value: joined.filter(c => c.completed).length, color: '#22d3a0' },
          ].map(s => (
            <div key={s.label} style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '14px 18px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: s.color }} />
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'Outfit', fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters + Create */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {CATS.map(c => (
              <button key={c} onClick={() => setFilter(c)} style={{
                padding: '4px 10px', borderRadius: 5, border: 'none', cursor: 'pointer',
                fontFamily: 'JetBrains Mono', fontSize: 8, letterSpacing: 0.5,
                background: filter === c ? (CAT_COLORS[c] || '#7c5cfc') : '#16181f',
                color: filter === c ? '#fff' : '#8b90a8',
              }}>{c.toUpperCase()}</button>
            ))}
          </div>
          <button onClick={() => setShowCreate(true)} style={{ background: '#f43f5e', border: 'none', borderRadius: 8, padding: '8px 16px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>⚡ Create Challenge</button>
        </div>

        {/* Challenge cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shown.map(c => {
            const pct = Math.round((c.progress / c.target) * 100)
            return (
              <div key={c.id} style={{
                background: '#111218', border: `1px solid ${c.joined ? `${c.color}30` : '#1e2030'}`,
                borderRadius: 14, padding: '18px 20px',
                borderLeft: `4px solid ${c.completed ? '#22d3a0' : c.joined ? c.color : '#1e2030'}`,
                opacity: c.completed ? 0.8 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1 }}>
                    <div style={{ fontSize: 22, flexShrink: 0 }}>{c.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: c.completed ? '#8b90a8' : '#e8eaf0', textDecoration: c.completed ? 'line-through' : 'none' }}>{c.title}</div>
                        {c.completed && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#22d3a0', background: '#22d3a018', padding: '2px 6px', borderRadius: 4 }}>COMPLETED ✓</span>}
                        {c.joined && !c.completed && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: c.color, background: `${c.color}18`, padding: '2px 6px', borderRadius: 4 }}>JOINED</span>}
                      </div>
                      <div style={{ fontFamily: 'Outfit', fontSize: 12, color: '#8b90a8', lineHeight: 1.5, marginBottom: 8 }}>{c.description}</div>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: CAT_COLORS[c.category] || '#7c5cfc' }}>{c.category.toUpperCase()}</span>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>⏱ {c.duration}</span>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f59e0b' }}>+{c.xp} XP</span>
                        {c.daysLeft > 0 && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{c.daysLeft} days left</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, marginLeft: 12 }}>
                    {c.joined && !c.completed && (
                      <button onClick={() => addProgress(c.id, 1)} style={{ background: `${c.color}18`, border: `1px solid ${c.color}40`, borderRadius: 7, padding: '6px 12px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 11, fontWeight: 600, color: c.color }}>+1 {c.unit.replace(/s$/, '')}</button>
                    )}
                    {!c.completed && (
                      <button onClick={() => toggleJoin(c.id)} style={{
                        background: c.joined ? 'transparent' : c.color, border: `1px solid ${c.joined ? '#1e2030' : c.color}`,
                        borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
                        fontFamily: 'Outfit', fontSize: 12, fontWeight: 600,
                        color: c.joined ? '#8b90a8' : '#fff',
                      }}>{c.joined ? 'Leave' : 'Join'}</button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                {c.joined && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>{c.progress}/{c.target} {c.unit}</span>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: c.completed ? '#22d3a0' : c.color }}>{pct}%</span>
                    </div>
                    <div style={{ background: '#16181f', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: c.completed ? '#22d3a0' : c.color, borderRadius: 4, transition: 'width 0.4s' }} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '16px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, color: '#e8eaf0', marginBottom: 14 }}>Your Active Challenges</div>
          {joined.filter(c => !c.completed).length === 0 ? (
            <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#3a3e55', textAlign: 'center', padding: '16px 0' }}>Join a challenge to get started!</div>
          ) : joined.filter(c => !c.completed).map(c => {
            const pct = Math.round((c.progress / c.target) * 100)
            return (
              <div key={c.id} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0', display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span>{c.icon}</span>{c.title.slice(0, 22)}{c.title.length > 22 ? '…' : ''}
                  </span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: c.color }}>{pct}%</span>
                </div>
                <div style={{ background: '#16181f', borderRadius: 3, height: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: c.color, borderRadius: 3 }} />
                </div>
              </div>
            )
          })}
        </div>

      </div>

      {/* Create Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowCreate(false)}>
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28, width: 420 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#f43f5e', letterSpacing: 2, marginBottom: 4 }}>// CREATE CHALLENGE</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 18, fontWeight: 800, color: '#e8eaf0', marginBottom: 20 }}>New Challenge</div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>CHALLENGE TITLE</div>
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. 21-Day Morning Workout"
                style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none' }}
                onFocus={e => (e.target.style.borderColor = '#f43f5e')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>DESCRIPTION</div>
              <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="What's the challenge about?" rows={2}
                style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none', resize: 'none' }}
                onFocus={e => (e.target.style.borderColor = '#f43f5e')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px', gap: 10, marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>CATEGORY</div>
                <select value={newCat} onChange={e => setNewCat(e.target.value)} style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }}>
                  {CATS.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>UNIT</div>
                <select value={newUnit} onChange={e => setNewUnit(e.target.value)} style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }}>
                  {['days', 'hours', 'problems', 'pages'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>TARGET</div>
                <input type="number" value={newTarget} onChange={e => setNewTarget(Number(e.target.value))}
                  style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'JetBrains Mono', fontSize: 13, outline: 'none' }} />
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>XP REWARD</div>
              <input type="number" value={newXp} onChange={e => setNewXp(Number(e.target.value))} step={100}
                style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 12px', color: '#f59e0b', fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={createChallenge} style={{ flex: 1, background: '#f43f5e', border: 'none', borderRadius: 9, padding: '11px', color: '#fff', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Create Challenge</button>
              <button onClick={() => setShowCreate(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '11px 16px', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
