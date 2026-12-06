import { useState } from 'react'

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const STUDY_HOURS_WEEK = [3.5, 5, 2, 6, 4, 1.5, 0]
const STUDY_HOURS_PREV = [2, 4, 3, 5, 3.5, 2, 1]

const SUBJECT_HOURS = [
  { name: 'Data Structures', hours: 8.5, color: '#f59e0b' },
  { name: 'Linear Algebra', hours: 6.0, color: '#7c5cfc' },
  { name: 'Physics 101', hours: 3.5, color: '#00d4ff' },
  { name: 'English Lit', hours: 2.0, color: '#22d3a0' },
  { name: 'Networks', hours: 2.5, color: '#fb923c' },
]

const HABIT_DATA = [
  { name: 'Morning Exercise', pct: 100, color: '#f43f5e' },
  { name: 'Read 30 min', pct: 100, color: '#7c5cfc' },
  { name: 'Drink 2L Water', pct: 71, color: '#00d4ff' },
  { name: 'No Social Media', pct: 57, color: '#22d3a0' },
  { name: 'Meditate', pct: 71, color: '#fb923c' },
  { name: 'Code 1 hour', pct: 86, color: '#f59e0b' },
]

const MONTH_STUDY = [18, 22, 19, 24, 21, 28, 25, 22]
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug']

type Period = 'week' | 'month'

export default function Analysis() {
  const [period, setPeriod] = useState<Period>('week')
  const [hoveredBar, setHoveredBar] = useState<number | null>(null)
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null)

  const weekTotal = STUDY_HOURS_WEEK.reduce((a, b) => a + b, 0)
  const prevTotal = STUDY_HOURS_PREV.reduce((a, b) => a + b, 0)
  const change = ((weekTotal - prevTotal) / prevTotal * 100).toFixed(0)
  const maxWeek = Math.max(...STUDY_HOURS_WEEK, ...STUDY_HOURS_PREV)
  const maxMonth = Math.max(...MONTH_STUDY)
  const totalSubjectH = SUBJECT_HOURS.reduce((a, b) => a + b.hours, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: 'This Week', value: `${weekTotal.toFixed(1)}h`, sub: `${change}% vs last week`, color: '#7c5cfc', up: Number(change) >= 0 },
          { label: 'Daily Average', value: `${(weekTotal / 7).toFixed(1)}h`, sub: 'last 7 days', color: '#00d4ff', up: true },
          { label: 'Best Day', value: `${Math.max(...STUDY_HOURS_WEEK)}h`, sub: WEEK_LABELS[STUDY_HOURS_WEEK.indexOf(Math.max(...STUDY_HOURS_WEEK))], color: '#22d3a0', up: true },
          { label: 'Habit Streak', value: '12 days', sub: 'current streak', color: '#f59e0b', up: true },
        ].map(k => (
          <div key={k.label} style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: k.color }} />
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 8 }}>{k.label.toUpperCase()}</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 28, fontWeight: 800, color: k.color, marginBottom: 4 }}>{k.value}</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: k.up ? '#22d3a0' : '#f43f5e' }}>
              {k.up && Number(change) !== 0 ? '▲' : '▼'} {k.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Study hours chart */}
      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 2, marginBottom: 3 }}>STUDY HOURS</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#e8eaf0' }}>
              {period === 'week' ? 'Weekly Breakdown' : 'Monthly Overview'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['week', 'month'] as Period[]).map(p => (
              <button key={p} onClick={() => setPeriod(p)} style={{
                padding: '5px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                fontFamily: 'JetBrains Mono', fontSize: 9, letterSpacing: 1,
                background: period === p ? '#7c5cfc' : '#16181f',
                color: period === p ? '#fff' : '#8b90a8',
              }}>{p.toUpperCase()}</button>
            ))}
          </div>
        </div>

        {period === 'week' ? (
          <>
            {/* Legend */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: '#7c5cfc' }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>This week</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: '#2a2d3e' }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>Last week</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
              {STUDY_HOURS_WEEK.map((h, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: '100%', display: 'flex', gap: 2, alignItems: 'flex-end', height: 100 }}>
                    {/* prev bar */}
                    <div style={{ flex: 1, borderRadius: '3px 3px 0 0', background: '#2a2d3e', height: `${(STUDY_HOURS_PREV[i] / maxWeek) * 100}%` }} />
                    {/* current bar */}
                    <div
                      onMouseEnter={() => setHoveredBar(i)} onMouseLeave={() => setHoveredBar(null)}
                      style={{ flex: 1, borderRadius: '3px 3px 0 0', background: hoveredBar === i ? '#9b7fff' : h === 0 ? '#16181f' : '#7c5cfc', height: `${(h / maxWeek) * 100}%`, transition: 'background 0.15s', cursor: 'default', position: 'relative' }}>
                      {hoveredBar === i && h > 0 && (
                        <div style={{ position: 'absolute', bottom: '105%', left: '50%', transform: 'translateX(-50%)', background: '#7c5cfc', color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 9, padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>{h}h</div>
                      )}
                    </div>
                  </div>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{WEEK_LABELS[i]}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 140 }}>
            {MONTH_STUDY.map((h, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div
                  onMouseEnter={() => setHoveredMonth(i)} onMouseLeave={() => setHoveredMonth(null)}
                  style={{ width: '100%', borderRadius: '4px 4px 0 0', height: `${(h / maxMonth) * 110}px`, background: hoveredMonth === i ? '#9b7fff' : '#7c5cfc', transition: 'background 0.15s', cursor: 'default', position: 'relative' }}>
                  {hoveredMonth === i && (
                    <div style={{ position: 'absolute', bottom: '105%', left: '50%', transform: 'translateX(-50%)', background: '#7c5cfc', color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 9, padding: '2px 6px', borderRadius: 4, whiteSpace: 'nowrap' }}>{h}h</div>
                  )}
                </div>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{MONTH_LABELS[i]}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Subject breakdown */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>Hours by Subject</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 16 }}>This week · {totalSubjectH}h total</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {SUBJECT_HOURS.map(s => (
              <div key={s.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontFamily: 'Outfit', fontSize: 13, color: '#e8eaf0' }}>{s.name}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: s.color }}>{s.hours}h</span>
                </div>
                <div style={{ background: '#16181f', borderRadius: 3, height: 5, overflow: 'hidden' }}>
                  <div style={{ width: `${(s.hours / totalSubjectH) * 100}%`, height: '100%', background: s.color, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Habit completion rates */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>Habit Completion</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginBottom: 16 }}>Last 7 days · average {Math.round(HABIT_DATA.reduce((a,b) => a+b.pct,0)/HABIT_DATA.length)}%</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {HABIT_DATA.map(h => (
              <div key={h.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: h.color, flexShrink: 0 }} />
                <span style={{ fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</span>
                <div style={{ width: 80, background: '#16181f', borderRadius: 3, height: 5, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ width: `${h.pct}%`, height: '100%', background: h.color, borderRadius: 3 }} />
                </div>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: h.color, width: 30, textAlign: 'right', flexShrink: 0 }}>{h.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
