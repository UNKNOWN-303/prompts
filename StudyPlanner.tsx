import { useState } from 'react'

type Task = { id: number; subject: string; task: string; due: string; priority: 'HIGH' | 'MED' | 'LOW'; done: boolean; color: string }

const SUBJECTS = ['Linear Algebra', 'Data Structures', 'Physics 101', 'English Lit', 'Database Systems', 'Networks']
const SUBJECT_COLORS: Record<string, string> = {
  'Linear Algebra': '#7c5cfc', 'Data Structures': '#f59e0b',
  'Physics 101': '#00d4ff', 'English Lit': '#22d3a0',
  'Database Systems': '#f43f5e', 'Networks': '#fb923c',
}
const P_COLORS = { HIGH: '#f43f5e', MED: '#f59e0b', LOW: '#22d3a0' }

const INIT_TASKS: Task[] = [
  { id: 1, subject: 'Data Structures', task: 'Assignment 3 — Sorting algorithms', due: '2026-08-11', priority: 'HIGH', done: false, color: '#f59e0b' },
  { id: 2, subject: 'Linear Algebra', task: 'Chapter 7 practice problems', due: '2026-08-10', priority: 'HIGH', done: false, color: '#7c5cfc' },
  { id: 3, subject: 'Physics 101', task: 'Lab report — Projectile motion', due: '2026-08-13', priority: 'MED', done: false, color: '#00d4ff' },
  { id: 4, subject: 'English Lit', task: 'Essay outline — Hamlet themes', due: '2026-08-15', priority: 'MED', done: false, color: '#22d3a0' },
  { id: 5, subject: 'Database Systems', task: 'ER diagram for project', due: '2026-08-12', priority: 'MED', done: true, color: '#f43f5e' },
  { id: 6, subject: 'Networks', task: 'TCP/IP protocol research', due: '2026-08-16', priority: 'LOW', done: false, color: '#fb923c' },
  { id: 7, subject: 'Linear Algebra', task: 'Midterm revision', due: '2026-08-18', priority: 'HIGH', done: false, color: '#7c5cfc' },
]

const TIME_BLOCKS = [
  { time: '08:00', subject: 'Linear Algebra', duration: 90, color: '#7c5cfc' },
  { time: '10:00', subject: 'Data Structures', duration: 60, color: '#f59e0b' },
  { time: '14:00', subject: 'Physics 101', duration: 45, color: '#00d4ff' },
  { time: '16:30', subject: 'English Lit', duration: 60, color: '#22d3a0' },
]

export default function StudyPlanner() {
  const [tasks, setTasks] = useState<Task[]>(INIT_TASKS)
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'MED' | 'LOW'>('ALL')
  const [showAdd, setShowAdd] = useState(false)
  const [newTask, setNewTask] = useState({ subject: SUBJECTS[0], task: '', due: '', priority: 'MED' as 'HIGH' | 'MED' | 'LOW' })

  function toggleTask(id: number) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function addTask() {
    if (!newTask.task || !newTask.due) return
    setTasks(prev => [...prev, {
      id: Date.now(), ...newTask,
      done: false, color: SUBJECT_COLORS[newTask.subject] || '#7c5cfc',
    }])
    setNewTask({ subject: SUBJECTS[0], task: '', due: '', priority: 'MED' })
    setShowAdd(false)
  }

  const shown = tasks.filter(t => filter === 'ALL' || t.priority === filter)
  const done = tasks.filter(t => t.done).length
  const progress = Math.round((done / tasks.length) * 100)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
      {/* Tasks Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Progress */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0' }}>Weekly Progress</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: 700, color: '#22d3a0' }}>{progress}%</div>
          </div>
          <div style={{ background: '#16181f', borderRadius: 4, height: 6, overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #7c5cfc, #22d3a0)', borderRadius: 4, transition: 'width 0.5s' }} />
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
            {(['HIGH', 'MED', 'LOW'] as const).map(p => {
              const count = tasks.filter(t => t.priority === p).length
              return (
                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: P_COLORS[p] }} />
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>{p} ({count})</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Filters + Tasks */}
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 22px', flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['ALL', 'HIGH', 'MED', 'LOW'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding: '4px 10px', borderRadius: 5, border: 'none', cursor: 'pointer',
                  fontFamily: 'JetBrains Mono', fontSize: 9, letterSpacing: 0.5,
                  background: filter === f ? (f === 'ALL' ? '#7c5cfc' : P_COLORS[f]) : '#16181f',
                  color: filter === f ? '#fff' : '#8b90a8',
                }}>{f}</button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} style={{
              background: '#7c5cfc', border: 'none', borderRadius: 7, padding: '7px 14px',
              color: '#fff', fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            }}>+ Add Task</button>
          </div>

          {showAdd && (
            <div style={{ background: '#16181f', border: '1px solid #7c5cfc40', borderRadius: 10, padding: 16, marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <select value={newTask.subject} onChange={e => setNewTask(p => ({ ...p, subject: e.target.value }))} style={{
                  background: '#111218', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px',
                  color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none',
                }}>
                  {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={newTask.priority} onChange={e => setNewTask(p => ({ ...p, priority: e.target.value as any }))} style={{
                  background: '#111218', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 10px',
                  color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none',
                }}>
                  <option value="HIGH">HIGH Priority</option>
                  <option value="MED">MED Priority</option>
                  <option value="LOW">LOW Priority</option>
                </select>
              </div>
              <input value={newTask.task} onChange={e => setNewTask(p => ({ ...p, task: e.target.value }))}
                placeholder="Task description..." style={{
                  width: '100%', background: '#111218', border: '1px solid #1e2030', borderRadius: 6,
                  padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12,
                  outline: 'none', marginBottom: 10,
                }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="date" value={newTask.due} onChange={e => setNewTask(p => ({ ...p, due: e.target.value }))} style={{
                  flex: 1, background: '#111218', border: '1px solid #1e2030', borderRadius: 6,
                  padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none',
                }} />
                <button onClick={addTask} style={{
                  background: '#22d3a0', border: 'none', borderRadius: 6, padding: '7px 16px',
                  color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                }}>Add</button>
                <button onClick={() => setShowAdd(false)} style={{
                  background: 'transparent', border: '1px solid #1e2030', borderRadius: 6, padding: '7px 12px',
                  color: '#8b90a8', fontFamily: 'Outfit', fontSize: 12, cursor: 'pointer',
                }}>Cancel</button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {shown.map(t => (
              <div key={t.id} onClick={() => toggleTask(t.id)} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                background: '#16181f', borderRadius: 10, padding: '12px 16px',
                borderLeft: `3px solid ${t.done ? '#2a2d3e' : t.color}`,
                cursor: 'pointer', opacity: t.done ? 0.5 : 1, transition: 'all 0.15s',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                  background: t.done ? t.color : 'transparent',
                  border: t.done ? 'none' : `2px solid ${t.color}60`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, color: '#0a0b0f', fontWeight: 700,
                }}>{t.done ? '✓' : ''}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 500, color: '#e8eaf0', textDecoration: t.done ? 'line-through' : 'none' }}>{t.task}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', marginTop: 2 }}>{t.subject} · Due {t.due}</div>
                </div>
                <span style={{
                  fontFamily: 'JetBrains Mono', fontSize: 8,
                  color: P_COLORS[t.priority], background: `${P_COLORS[t.priority]}18`,
                  padding: '2px 6px', borderRadius: 3,
                }}>{t.priority}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '18px 20px' }}>
        <div style={{ fontFamily: 'Outfit', fontSize: 16, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>Today's Schedule</div>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 1, marginBottom: 20 }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {TIME_BLOCKS.map((b, i) => (
            <div key={i} style={{
              background: `${b.color}12`, border: `1px solid ${b.color}30`,
              borderRadius: 10, padding: '12px 14px',
              borderLeft: `3px solid ${b.color}`,
            }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: b.color, marginBottom: 4 }}>{b.time}</div>
              <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0', marginBottom: 2 }}>{b.subject}</div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>{b.duration} min session</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20, padding: '14px', background: '#16181f', borderRadius: 10, border: '1px solid #1e2030' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 1, marginBottom: 8 }}>POMODORO TIMER</div>
          <PomodoroTimer />
        </div>
      </div>
    </div>
  )
}

function PomodoroTimer() {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(25 * 60)
  const [intervalId, setIntervalId] = useState<ReturnType<typeof setInterval> | null>(null)

  function toggle() {
    if (running) {
      clearInterval(intervalId!)
      setIntervalId(null)
      setRunning(false)
    } else {
      const id = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) { clearInterval(id); setRunning(false); return 25 * 60 }
          return s - 1
        })
      }, 1000)
      setIntervalId(id)
      setRunning(true)
    }
  }

  const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')
  const progress = (1 - seconds / (25 * 60)) * 100

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 32, fontWeight: 700, color: '#7c5cfc', marginBottom: 10 }}>
        {mins}:{secs}
      </div>
      <div style={{ background: '#111218', borderRadius: 4, height: 4, overflow: 'hidden', marginBottom: 12 }}>
        <div style={{ width: `${progress}%`, height: '100%', background: '#7c5cfc', transition: 'width 1s linear' }} />
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={toggle} style={{
          background: running ? '#f43f5e' : '#7c5cfc', border: 'none', borderRadius: 7,
          padding: '7px 20px', color: '#fff', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
        }}>{running ? 'Pause' : 'Start'}</button>
        <button onClick={() => { clearInterval(intervalId!); setRunning(false); setSeconds(25 * 60) }} style={{
          background: '#16181f', border: '1px solid #1e2030', borderRadius: 7,
          padding: '7px 14px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 12, cursor: 'pointer',
        }}>Reset</button>
      </div>
    </div>
  )
}
