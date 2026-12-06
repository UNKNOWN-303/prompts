import { useState, useMemo } from 'react'

type DayRecord = Record<string, boolean> // key: "YYYY-MM-DD"

type Habit = {
  id: number
  name: string
  icon: string
  color: string
  best: number
  days: DayRecord
}

const SUGGESTIONS = [
  { name: 'Journal 5 min', icon: '✏️', color: '#7c5cfc' },
  { name: 'Cold shower', icon: '🚿', color: '#00d4ff' },
  { name: 'Walk 10,000 steps', icon: '🦶', color: '#22d3a0' },
  { name: 'No caffeine after 4PM', icon: '☕', color: '#f59e0b' },
]

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAY_NAMES = ['Su','Mo','Tu','We','Th','Fr','Sa']

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function today() { return toKey(new Date()) }

function sevenDayWindow(anchor: Date): Date[] {
  const days: Date[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(anchor)
    d.setDate(anchor.getDate() - i)
    days.push(d)
  }
  return days
}

function buildInitHabits(): Habit[] {
  const t = new Date()
  function pastDays(pattern: boolean[]) {
    const rec: DayRecord = {}
    pattern.forEach((v, i) => {
      const d = new Date(t)
      d.setDate(t.getDate() - (6 - i))
      rec[toKey(d)] = v
    })
    return rec
  }
  return [
    { id: 1, name: 'Morning Exercise', icon: '🏃', color: '#f43f5e', best: 21, days: pastDays([true,true,true,true,true,true,true]) },
    { id: 2, name: 'Read 30 min', icon: '📖', color: '#7c5cfc', best: 30, days: pastDays([true,true,true,true,true,true,true]) },
    { id: 3, name: 'Drink 2L Water', icon: '💧', color: '#00d4ff', best: 14, days: pastDays([true,true,true,true,true,false,false]) },
    { id: 4, name: 'No Social Media before 10AM', icon: '📵', color: '#22d3a0', best: 7, days: pastDays([true,true,false,true,true,false,false]) },
    { id: 5, name: 'Meditate 10 min', icon: '🧘', color: '#fb923c', best: 12, days: pastDays([true,false,true,true,true,true,false]) },
    { id: 6, name: 'Code for 1 hour', icon: '💻', color: '#f59e0b', best: 20, days: pastDays([true,true,true,true,true,true,false]) },
  ]
}

function calcStreak(habit: Habit): number {
  let streak = 0
  const t = new Date()
  for (let i = 0; i < 365; i++) {
    const d = new Date(t)
    d.setDate(t.getDate() - i)
    if (habit.days[toKey(d)]) streak++
    else break
  }
  return streak
}

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>(buildInitHabits)
  const [anchor, setAnchor] = useState(new Date())
  const [calendarMonth, setCalendarMonth] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() } })
  const [showCalendar, setShowCalendar] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newIcon, setNewIcon] = useState('⭐')
  const [newColor, setNewColor] = useState('#7c5cfc')

  const windowDays = useMemo(() => sevenDayWindow(anchor), [anchor])
  const anchorKey = toKey(anchor)
  const todayKey = today()
  const isToday = anchorKey === todayKey

  function goDay(delta: number) {
    const d = new Date(anchor)
    d.setDate(d.getDate() + delta)
    // Don't go past today
    if (d > new Date()) return
    setAnchor(d)
  }

  function jumpToDay(d: Date) {
    if (d > new Date()) return
    setAnchor(new Date(d))
    setShowCalendar(false)
  }

  function toggleHabitDay(hid: number, key: string) {
    setHabits(prev => prev.map(h => {
      if (h.id !== hid) return h
      const days = { ...h.days, [key]: !h.days[key] }
      const streak = calcStreak({ ...h, days })
      return { ...h, days, best: Math.max(h.best, streak) }
    }))
  }

  function addHabit() {
    if (!newName.trim()) return
    setHabits(prev => [...prev, { id: Date.now(), name: newName, icon: newIcon, color: newColor, best: 0, days: {} }])
    setNewName(''); setShowAdd(false)
  }

  function addSuggestion(s: typeof SUGGESTIONS[0]) {
    if (habits.some(h => h.name === s.name)) return
    setHabits(prev => [...prev, { id: Date.now(), name: s.name, icon: s.icon, color: s.color, best: 0, days: {} }])
  }

  function removeHabit(id: number) {
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  const doneOnAnchor = habits.filter(h => h.days[anchorKey]).length
  const pct = habits.length ? Math.round((doneOnAnchor / habits.length) * 100) : 0

  // Calendar grid
  const calDays = useMemo(() => {
    const { year, month } = calendarMonth
    const first = new Date(year, month, 1).getDay()
    const total = new Date(year, month + 1, 0).getDate()
    const cells: (Date | null)[] = Array(first).fill(null)
    for (let d = 1; d <= total; d++) cells.push(new Date(year, month, d))
    return cells
  }, [calendarMonth])

  function completionForDay(d: Date) {
    const k = toKey(d)
    const done = habits.filter(h => h.days[k]).length
    return habits.length ? done / habits.length : 0
  }

  const anchorLabel = isToday
    ? 'Today'
    : anchor.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 272px', gap: 16 }}>
      {/* Main */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Day Navigator + completion */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <button onClick={() => goDay(-1)} style={{
              background: '#16181f', border: '1px solid #1e2030', borderRadius: 7,
              width: 32, height: 32, cursor: 'pointer', color: '#8b90a8', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>‹</button>
            <button onClick={() => setShowCalendar(c => !c)} style={{
              flex: 1, background: showCalendar ? '#7c5cfc18' : '#16181f',
              border: `1px solid ${showCalendar ? '#7c5cfc' : '#1e2030'}`,
              borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              <span style={{ fontSize: 13 }}>📅</span>
              <span style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0' }}>{anchorLabel}</span>
              {!isToday && (
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', background: '#7c5cfc18', padding: '2px 6px', borderRadius: 4 }}>
                  {anchor.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
            </button>
            <button onClick={() => goDay(1)} disabled={isToday} style={{
              background: '#16181f', border: '1px solid #1e2030', borderRadius: 7,
              width: 32, height: 32, cursor: isToday ? 'default' : 'pointer',
              color: isToday ? '#2a2d3e' : '#8b90a8', fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>›</button>
            {!isToday && (
              <button onClick={() => setAnchor(new Date())} style={{
                background: '#7c5cfc', border: 'none', borderRadius: 7,
                padding: '6px 12px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, color: '#fff',
              }}>Today</button>
            )}
          </div>

          {/* Calendar dropdown */}
          {showCalendar && (
            <div style={{ marginBottom: 16, background: '#16181f', borderRadius: 10, border: '1px solid #1e2030', padding: '14px' }}>
              {/* Month nav */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <button onClick={() => setCalendarMonth(m => {
                  const d = new Date(m.year, m.month - 1, 1)
                  return { year: d.getFullYear(), month: d.getMonth() }
                })} style={{ background: 'transparent', border: 'none', color: '#8b90a8', cursor: 'pointer', fontSize: 16 }}>‹</button>
                <span style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, color: '#e8eaf0' }}>
                  {MONTH_NAMES[calendarMonth.month]} {calendarMonth.year}
                </span>
                <button onClick={() => setCalendarMonth(m => {
                  const d = new Date(m.year, m.month + 1, 1)
                  return { year: d.getFullYear(), month: d.getMonth() }
                })} style={{ background: 'transparent', border: 'none', color: '#8b90a8', cursor: 'pointer', fontSize: 16 }}>›</button>
              </div>
              {/* Day names */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
                {DAY_NAMES.map(d => (
                  <div key={d} style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55', textAlign: 'center', padding: '2px 0' }}>{d}</div>
                ))}
              </div>
              {/* Date cells */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
                {calDays.map((d, i) => {
                  if (!d) return <div key={i} />
                  const key = toKey(d)
                  const isFuture = d > new Date()
                  const isSelected = key === anchorKey
                  const isToday2 = key === todayKey
                  const comp = completionForDay(d)
                  const dotColor = comp >= 0.8 ? '#22d3a0' : comp >= 0.5 ? '#f59e0b' : comp > 0 ? '#f43f5e' : '#2a2d3e'
                  return (
                    <button key={i} onClick={() => !isFuture && jumpToDay(d)} style={{
                      background: isSelected ? '#7c5cfc' : isToday2 ? '#7c5cfc18' : 'transparent',
                      border: isToday2 && !isSelected ? '1px solid #7c5cfc40' : '1px solid transparent',
                      borderRadius: 6, padding: '4px 2px', cursor: isFuture ? 'default' : 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                    }}>
                      <span style={{ fontFamily: 'Outfit', fontSize: 11, color: isSelected ? '#fff' : isFuture ? '#2a2d3e' : '#e8eaf0' }}>{d.getDate()}</span>
                      {!isFuture && comp > 0 && (
                        <div style={{ width: 4, height: 4, borderRadius: '50%', background: isSelected ? 'rgba(255,255,255,0.6)' : dotColor }} />
                      )}
                    </button>
                  )
                })}
              </div>
              <div style={{ marginTop: 10, display: 'flex', gap: 12, justifyContent: 'center' }}>
                {[['#22d3a0','≥80%'],['#f59e0b','≥50%'],['#f43f5e','<50%']].map(([c,l]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: c }} />
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7-day strip */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 14 }}>
            {windowDays.map(d => {
              const k = toKey(d)
              const isAnchor = k === anchorKey
              const isFuture = d > new Date()
              const comp = completionForDay(d)
              const bg = comp >= 0.8 ? '#22d3a020' : comp >= 0.5 ? '#f59e0b20' : comp > 0 ? '#f43f5e20' : 'transparent'
              const dot = comp >= 0.8 ? '#22d3a0' : comp >= 0.5 ? '#f59e0b' : comp > 0 ? '#f43f5e' : '#2a2d3e'
              return (
                <button key={k} onClick={() => !isFuture && jumpToDay(d)} style={{
                  flex: 1, borderRadius: 8, padding: '6px 2px',
                  background: isAnchor ? '#7c5cfc' : bg,
                  border: isAnchor ? 'none' : '1px solid #1e2030',
                  cursor: isFuture ? 'default' : 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: isAnchor ? 'rgba(255,255,255,0.7)' : '#8b90a8' }}>
                    {d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0,2).toUpperCase()}
                  </span>
                  <span style={{ fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, color: isAnchor ? '#fff' : isFuture ? '#2a2d3e' : '#e8eaf0' }}>
                    {d.getDate()}
                  </span>
                  {!isFuture && <div style={{ width: 4, height: 4, borderRadius: '50%', background: isAnchor ? 'rgba(255,255,255,0.5)' : dot }} />}
                </button>
              )
            })}
          </div>

          {/* Completion bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0' }}>
              {doneOnAnchor}/{habits.length} habits completed
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 20, fontWeight: 700, color: pct >= 80 ? '#22d3a0' : pct >= 50 ? '#f59e0b' : '#f43f5e' }}>
              {pct}%
            </div>
          </div>
          <div style={{ background: '#16181f', borderRadius: 4, height: 6, overflow: 'hidden' }}>
            <div style={{
              width: `${pct}%`, height: '100%', borderRadius: 4, transition: 'width 0.4s',
              background: pct >= 80 ? '#22d3a0' : pct >= 50 ? '#f59e0b' : '#f43f5e',
            }} />
          </div>
        </div>

        {/* Habit rows */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, overflow: 'hidden' }}>
          {/* Column header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr repeat(7, 34px) 32px',
            padding: '10px 18px', borderBottom: '1px solid #1e2030', background: '#16181f',
            alignItems: 'center',
          }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>HABIT</div>
            {windowDays.map(d => {
              const k = toKey(d)
              const isAnchor = k === anchorKey
              return (
                <div key={k} style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: isAnchor ? '#7c5cfc' : '#3a3e55', textAlign: 'center', fontWeight: isAnchor ? 700 : 400 }}>
                  {d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0,2)}
                </div>
              )
            })}
            <div />
          </div>

          {habits.map(h => {
            const streak = calcStreak(h)
            return (
              <div key={h.id} style={{
                display: 'grid', gridTemplateColumns: '1fr repeat(7, 34px) 32px',
                padding: '10px 18px', borderBottom: '1px solid #1e2030', alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ fontSize: 15, flexShrink: 0 }}>{h.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 500, color: '#e8eaf0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: h.color }}>🔥 {streak} · Best: {h.best}</div>
                  </div>
                </div>
                {windowDays.map(d => {
                  const k = toKey(d)
                  const done = !!h.days[k]
                  const isAnchor = k === anchorKey
                  const isFuture = d > new Date()
                  return (
                    <div key={k} style={{ display: 'flex', justifyContent: 'center' }}>
                      <button onClick={() => !isFuture && toggleHabitDay(h.id, k)} style={{
                        width: 22, height: 22, borderRadius: 5, cursor: isFuture ? 'default' : 'pointer',
                        background: done ? h.color : isAnchor ? '#1e2030' : 'transparent',
                        border: done ? 'none' : `1px solid ${isAnchor ? '#2a2d3e' : '#1e2030'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, color: '#0a0b0f', fontWeight: 700,
                        transition: 'all 0.12s',
                        boxShadow: done && isAnchor ? `0 0 8px ${h.color}60` : 'none',
                        opacity: isFuture ? 0.2 : 1,
                      }}>{done ? '✓' : ''}</button>
                    </div>
                  )
                })}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <button onClick={() => removeHabit(h.id)} style={{
                    background: 'transparent', border: 'none', color: '#2a2d3e',
                    cursor: 'pointer', fontSize: 12, width: 22, height: 22,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 4, transition: 'color 0.12s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#f43f5e')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#2a2d3e')}
                  >✕</button>
                </div>
              </div>
            )
          })}

          {/* Add row */}
          <div style={{ padding: '12px 18px' }}>
            {showAdd ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input value={newIcon} onChange={e => setNewIcon(e.target.value)}
                  style={{ width: 40, background: '#16181f', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 6px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 14, outline: 'none', textAlign: 'center' }} />
                <input value={newName} onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addHabit()}
                  placeholder="New habit name..." style={{
                    flex: 1, background: '#16181f', border: '1px solid #7c5cfc60', borderRadius: 6,
                    padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none',
                  }} autoFocus />
                <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', cursor: 'pointer', padding: 2, background: '#16181f' }} />
                <button onClick={addHabit} style={{
                  background: '#22d3a0', border: 'none', borderRadius: 6, padding: '7px 14px',
                  color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                }}>Add</button>
                <button onClick={() => setShowAdd(false)} style={{
                  background: 'transparent', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px',
                  color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12,
                }}>✕</button>
              </div>
            ) : (
              <button onClick={() => setShowAdd(true)} style={{
                background: 'transparent', border: '1px dashed #2a2d3e', borderRadius: 8,
                padding: '8px 16px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 12, cursor: 'pointer', width: '100%',
              }}>+ Add new habit</button>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Streak leaders */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0', marginBottom: 14 }}>Streak Leaders</div>
          {[...habits].sort((a, b) => calcStreak(b) - calcStreak(a)).slice(0, 4).map((h, i) => (
            <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: i === 0 ? '#f59e0b' : '#3a3e55', width: 18, textAlign: 'center' }}>#{i+1}</div>
              <span style={{ fontSize: 14 }}>{h.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</div>
              </div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: h.color, flexShrink: 0 }}>{calcStreak(h)}🔥</div>
            </div>
          ))}
        </div>

        {/* Suggestions */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>Suggested Habits</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 14, letterSpacing: 0.5 }}>Popular among students</div>
          {SUGGESTIONS.map(s => {
            const added = habits.some(h => h.name === s.name)
            return (
              <button key={s.name} onClick={() => addSuggestion(s)} disabled={added} style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                padding: '10px 12px', marginBottom: 6, borderRadius: 9,
                background: '#16181f', border: `1px solid ${added ? '#22d3a030' : '#1e2030'}`,
                cursor: added ? 'default' : 'pointer',
              }}>
                <span style={{ fontSize: 14 }}>{s.icon}</span>
                <span style={{ flex: 1, fontFamily: 'Outfit', fontSize: 12, color: added ? '#3a3e55' : '#e8eaf0', textAlign: 'left' }}>{s.name}</span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: added ? '#22d3a0' : s.color }}>
                  {added ? 'Added ✓' : '+ Add'}
                </span>
              </button>
            )
          })}
        </div>

        {/* Quote */}
        <div style={{ background: '#fb923c0a', border: '1px solid #fb923c20', borderRadius: 12, padding: '16px 18px' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#fb923c', letterSpacing: 1, marginBottom: 6 }}>✦ DAILY MOTIVATION</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#c8cad8', lineHeight: 1.6 }}>
            "We are what we repeatedly do. Excellence, then, is not an act but a habit."
          </div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#fb923c', marginTop: 8 }}>— Aristotle</div>
        </div>
      </div>
    </div>
  )
}
