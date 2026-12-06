import { useState } from 'react'

type CalEvent = { id: number; title: string; date: string; time: string; endTime: string; category: string; color: string; description: string; allDay: boolean }

const CAT_COLORS: Record<string, string> = {
  Exam: '#f43f5e', Assignment: '#f59e0b', Lecture: '#7c5cfc',
  Social: '#22d3a0', Personal: '#fb923c', Study: '#00d4ff',
}

function pad(n: number) { return String(n).padStart(2, '0') }
function toKey(y: number, m: number, d: number) { return `${y}-${pad(m + 1)}-${pad(d)}` }

const NOW = new Date()
const Y = NOW.getFullYear()
const M = NOW.getMonth()

const INIT_EVENTS: CalEvent[] = [
  { id: 1, title: 'Linear Algebra Midterm', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate() + 3)}`, time: '09:00', endTime: '11:00', category: 'Exam', color: '#f43f5e', description: 'Chapters 1-7, focus on eigenvalues and matrix decomposition.', allDay: false },
  { id: 2, title: 'Data Structures Assignment', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate() + 1)}`, time: '23:59', endTime: '23:59', category: 'Assignment', color: '#f59e0b', description: 'Implement heap sort and submit via portal.', allDay: false },
  { id: 3, title: 'CS Lecture — Graphs', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate())}`, time: '10:00', endTime: '11:30', category: 'Lecture', color: '#7c5cfc', description: 'BFS, DFS, shortest path algorithms.', allDay: false },
  { id: 4, title: 'Study Group Meeting', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate() + 2)}`, time: '15:00', endTime: '17:00', category: 'Study', color: '#00d4ff', description: 'Library room B12. Prep for midterm.', allDay: false },
  { id: 5, title: 'Physics Lab', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate() + 4)}`, time: '14:00', endTime: '16:00', category: 'Lecture', color: '#7c5cfc', description: 'Projectile motion experiment.', allDay: false },
  { id: 6, title: 'Campus Career Fair', date: `${Y}-${pad(M + 1)}-${pad(NOW.getDate() + 6)}`, time: '10:00', endTime: '17:00', category: 'Social', color: '#22d3a0', description: 'Bring printed resumes. Formal attire.', allDay: true },
]

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
const CATS = Object.keys(CAT_COLORS)
type View = 'month' | 'week' | 'list'

export default function CalendarView() {
  const [events, setEvents] = useState<CalEvent[]>(INIT_EVENTS)
  const [viewMonth, setViewMonth] = useState({ year: Y, month: M })
  const [view, setView] = useState<View>('month')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalEvent | null>(null)
  const [form, setForm] = useState({
    title: '', date: new Date().toISOString().slice(0, 10), time: '09:00', endTime: '10:00',
    category: 'Study', description: '', allDay: false,
  })

  const { year, month } = viewMonth
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayKey = toKey(Y, M, NOW.getDate())

  function prevMonth() {
    setViewMonth(({ year, month }) => month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 })
  }
  function nextMonth() {
    setViewMonth(({ year, month }) => month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 })
  }

  function eventsFor(key: string) { return events.filter(e => e.date === key) }

  function addEvent() {
    if (!form.title.trim()) return
    setEvents(prev => [...prev, {
      id: Date.now(), title: form.title, date: form.date, time: form.time, endTime: form.endTime,
      category: form.category, color: CAT_COLORS[form.category] || '#7c5cfc',
      description: form.description, allDay: form.allDay,
    }])
    setForm({ title: '', date: new Date().toISOString().slice(0, 10), time: '09:00', endTime: '10:00', category: 'Study', description: '', allDay: false })
    setShowAdd(false)
  }

  function deleteEvent(id: number) {
    setEvents(prev => prev.filter(e => e.id !== id))
    setSelectedEvent(null)
  }

  // Sorted upcoming events for list view
  const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date))

  // Selected date events
  const dayEvents = selectedDate ? eventsFor(selectedDate) : []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={prevMonth} style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, width: 32, height: 32, cursor: 'pointer', color: '#8b90a8', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            <div style={{ fontFamily: 'Outfit', fontSize: 18, fontWeight: 700, color: '#e8eaf0', minWidth: 180 }}>{MONTH_NAMES[month]} {year}</div>
            <button onClick={nextMonth} style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, width: 32, height: 32, cursor: 'pointer', color: '#8b90a8', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
            <button onClick={() => setViewMonth({ year: Y, month: M })} style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', background: '#7c5cfc18', border: '1px solid #7c5cfc30', borderRadius: 5, padding: '4px 9px', cursor: 'pointer' }}>Today</button>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div style={{ display: 'flex', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, overflow: 'hidden' }}>
              {(['month', 'list'] as View[]).map(v => (
                <button key={v} onClick={() => setView(v)} style={{
                  padding: '6px 12px', border: 'none', cursor: 'pointer', fontFamily: 'JetBrains Mono', fontSize: 9,
                  background: view === v ? '#7c5cfc' : 'transparent', color: view === v ? '#fff' : '#8b90a8',
                }}>{v.toUpperCase()}</button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} style={{ background: '#7c5cfc', border: 'none', borderRadius: 8, padding: '8px 16px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>+ Event</button>
          </div>
        </div>

        {view === 'month' && (
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, overflow: 'hidden' }}>
            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #1e2030' }}>
              {DAY_NAMES.map(d => (
                <div key={d} style={{ padding: '10px 0', textAlign: 'center', fontFamily: 'JetBrains Mono', fontSize: 9, color: '#3a3e55', letterSpacing: 1 }}>{d.toUpperCase()}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
              {Array(firstDay).fill(null).map((_, i) => (
                <div key={`e${i}`} style={{ minHeight: 90, borderRight: '1px solid #1e2030', borderBottom: '1px solid #1e2030', background: '#0a0b0f' }} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const key = toKey(year, month, day)
                const dayEvts = eventsFor(key)
                const isToday = key === todayKey
                const isSelected = key === selectedDate
                return (
                  <div key={day} onClick={() => setSelectedDate(key === selectedDate ? null : key)} style={{
                    minHeight: 90, borderRight: '1px solid #1e2030', borderBottom: '1px solid #1e2030',
                    padding: '8px', cursor: 'pointer',
                    background: isSelected ? '#7c5cfc0a' : isToday ? '#7c5cfc08' : 'transparent',
                    transition: 'background 0.12s',
                  }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#16181f' }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isToday ? '#7c5cfc08' : 'transparent' }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4,
                      background: isToday ? '#7c5cfc' : 'transparent',
                      fontFamily: 'Outfit', fontSize: 13, fontWeight: isToday ? 700 : 400,
                      color: isToday ? '#fff' : '#e8eaf0',
                    }}>{day}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {dayEvts.slice(0, 3).map(ev => (
                        <div key={ev.id} onClick={e => { e.stopPropagation(); setSelectedEvent(ev) }} style={{
                          background: `${ev.color}22`, borderLeft: `2px solid ${ev.color}`,
                          borderRadius: '0 3px 3px 0', padding: '1px 4px',
                          fontFamily: 'Outfit', fontSize: 10, color: ev.color, overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer',
                        }}>{ev.title}</div>
                      ))}
                      {dayEvts.length > 3 && <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>+{dayEvts.length - 3} more</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {view === 'list' && (
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid #1e2030', background: '#16181f' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 2 }}>ALL EVENTS — {upcoming.length}</span>
            </div>
            {upcoming.length === 0 && <div style={{ padding: '32px', textAlign: 'center', color: '#3a3e55', fontFamily: 'Outfit', fontSize: 14 }}>No events yet. Add one!</div>}
            {upcoming.map(ev => (
              <div key={ev.id} onClick={() => setSelectedEvent(ev)} style={{
                display: 'flex', gap: 14, padding: '14px 18px', borderBottom: '1px solid #1e2030',
                cursor: 'pointer', borderLeft: `3px solid ${ev.color}`, transition: 'background 0.12s',
              }}
                onMouseEnter={e => (e.currentTarget.style.background = '#16181f')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <div style={{ minWidth: 60 }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>{ev.date}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: ev.color }}>{ev.allDay ? 'All Day' : ev.time}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0', marginBottom: 2 }}>{ev.title}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: CAT_COLORS[ev.category] || '#7c5cfc' }}>{ev.category.toUpperCase()}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Selected day events */}
        {selectedDate && (
          <div style={{ background: '#111218', border: '1px solid #7c5cfc30', borderRadius: 12, padding: '14px 16px' }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 1, marginBottom: 10 }}>
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}
            </div>
            {dayEvents.length === 0 ? (
              <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#3a3e55', textAlign: 'center', padding: '12px 0' }}>No events. <button onClick={() => { setForm(f => ({ ...f, date: selectedDate })); setShowAdd(true) }} style={{ background: 'transparent', border: 'none', color: '#7c5cfc', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13 }}>Add one?</button></div>
            ) : dayEvents.map(ev => (
              <div key={ev.id} onClick={() => setSelectedEvent(ev)} style={{
                padding: '10px 12px', marginBottom: 6, borderRadius: 9,
                background: `${ev.color}10`, border: `1px solid ${ev.color}30`, cursor: 'pointer',
              }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, color: '#e8eaf0' }}>{ev.title}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: ev.color, marginTop: 3 }}>
                  {ev.allDay ? 'All Day' : `${ev.time} – ${ev.endTime}`} · {ev.category}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming 5 */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, color: '#e8eaf0', marginBottom: 12 }}>Upcoming</div>
          {upcoming.slice(0, 5).map(ev => (
            <div key={ev.id} onClick={() => setSelectedEvent(ev)} style={{ display: 'flex', gap: 10, marginBottom: 10, cursor: 'pointer' }}>
              <div style={{ width: 3, borderRadius: 2, background: ev.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, color: '#e8eaf0' }}>{ev.title}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{ev.date} · {ev.allDay ? 'All Day' : ev.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Category legend */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 2, marginBottom: 10 }}>CATEGORIES</div>
          {CATS.map(c => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: CAT_COLORS[c] }} />
              <span style={{ fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0' }}>{c}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#3a3e55', marginLeft: 'auto' }}>
                {events.filter(e => e.category === c).length}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowAdd(false)}>
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28, width: 420 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 2, marginBottom: 4 }}>// ADD EVENT</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 18, fontWeight: 800, color: '#e8eaf0', marginBottom: 20 }}>New Event</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Event title"
                style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, outline: 'none' }}
                onFocus={e => (e.target.style.borderColor = '#7c5cfc')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 4 }}>DATE</div>
                  <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
                </div>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 4 }}>CATEGORY</div>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }}>
                    {CATS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.allDay} onChange={e => setForm(f => ({ ...f, allDay: e.target.checked }))} />
                <span style={{ fontFamily: 'Outfit', fontSize: 13, color: '#e8eaf0' }}>All Day</span>
              </label>
              {!form.allDay && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 4 }}>START TIME</div>
                    <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                      style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
                  </div>
                  <div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 4 }}>END TIME</div>
                    <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                      style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
                  </div>
                </div>
              )}
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Description (optional)" rows={2}
                style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none', resize: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button onClick={addEvent} style={{ flex: 1, background: '#7c5cfc', border: 'none', borderRadius: 9, padding: '11px', color: '#fff', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Add Event</button>
              <button onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '11px 16px', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setSelectedEvent(null)}>
          <div style={{ background: '#111218', border: `1px solid ${selectedEvent.color}40`, borderRadius: 16, padding: 28, width: 380, borderLeft: `4px solid ${selectedEvent.color}` }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: selectedEvent.color, letterSpacing: 2, marginBottom: 4 }}>{selectedEvent.category.toUpperCase()}</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, color: '#e8eaf0', marginBottom: 8 }}>{selectedEvent.title}</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#8b90a8', marginBottom: 6 }}>📅 {selectedEvent.date}</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#8b90a8', marginBottom: 16 }}>
              ⏰ {selectedEvent.allDay ? 'All Day' : `${selectedEvent.time} – ${selectedEvent.endTime}`}
            </div>
            {selectedEvent.description && (
              <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#c8cad8', lineHeight: 1.6, marginBottom: 20 }}>{selectedEvent.description}</div>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => deleteEvent(selectedEvent.id)} style={{ flex: 1, background: '#f43f5e18', border: '1px solid #f43f5e40', borderRadius: 9, padding: '10px', color: '#f43f5e', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer' }}>Delete Event</button>
              <button onClick={() => setSelectedEvent(null)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '10px 16px', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
