import { useState, useRef, createContext, useContext } from 'react'
import Dashboard from './components/Dashboard'
import Notes from './components/Notes'
import StudyPlanner from './components/StudyPlanner'
import ExpenseTracker from './components/ExpenseTracker'
import QuizGenerator from './components/QuizGenerator'
import HabitTracker from './components/HabitTracker'
import Analysis from './components/Analysis'
import Challenges from './components/Challenges'
import CalendarView from './components/CalendarView'

// Global user context
export type UserProfile = {
  username: string
  displayName: string
  bio: string
  profilePic: string | null
  major: string
  year: number
}

export const UserCtx = createContext<{
  user: UserProfile
  setUser: (u: UserProfile) => void
}>({
  user: { username: 'alexchen', displayName: 'Alex Chen', bio: 'CS student passionate about algorithms and building cool things. Coffee-fueled coder, always learning.', profilePic: null, major: 'CS', year: 3 },
  setUser: () => {},
})

export function useUser() { return useContext(UserCtx) }

const NAV_GROUPS = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Home', icon: '⌘', color: '#7c5cfc' },
      { id: 'analysis', label: 'Analysis', icon: '◎', color: '#00d4ff' },
      { id: 'notes', label: 'Notes', icon: '✎', color: '#22d3a0' },
      { id: 'planner', label: 'Study Planner', icon: '◷', color: '#f59e0b' },
      { id: 'expenses', label: 'Expenses', icon: '◉', color: '#f43f5e' },
      { id: 'quiz', label: 'Quiz', icon: '?', color: '#fb923c' },
      { id: 'habits', label: 'Habits', icon: '✦', color: '#7c5cfc' },
      { id: 'calendar', label: 'Calendar', icon: '▦', color: '#00d4ff' },
      { id: 'challenges', label: 'Challenges', icon: '⚡', color: '#f43f5e' },
    ],
  },
]

const ALL_NAV = NAV_GROUPS.flatMap(g => g.items)

function countWords(s: string) {
  return s.trim() === '' ? 0 : s.trim().split(/\s+/).length
}

export default function App() {
  const [active, setActive] = useState('dashboard')
  const [user, setUser] = useState<UserProfile>({
    username: 'alexchen',
    displayName: 'Alex Chen',
    bio: 'CS student passionate about algorithms and building cool things. Coffee-fueled coder, always learning.',
    profilePic: null,
    major: 'CS',
    year: 3,
  })
  const [editingProfile, setEditingProfile] = useState(false)
  const [draft, setDraft] = useState<UserProfile>(user)
  const fileRef = useRef<HTMLInputElement>(null)

  function openEdit() { setDraft({ ...user }); setEditingProfile(true) }
  function saveProfile() { setUser(draft); setEditingProfile(false) }

  function handlePicChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setDraft(d => ({ ...d, profilePic: url }))
  }

  const current = ALL_NAV.find(n => n.id === active) ?? ALL_NAV[0]
  const initial = user.displayName.charAt(0).toUpperCase()
  const bioWords = countWords(draft.bio)

  return (
    <UserCtx.Provider value={{ user, setUser }}>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0b0f' }}>
        {/* Sidebar */}
        <aside style={{
          width: 228, background: '#111218', borderRight: '1px solid #1e2030',
          display: 'flex', flexDirection: 'column', padding: '20px 0 0',
          position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50, overflowY: 'auto',
        }}>
          {/* Logo */}
          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#7c5cfc', letterSpacing: 3, marginBottom: 2 }}>STUDENT</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 22, fontWeight: 800, color: '#e8eaf0', letterSpacing: -0.5 }}>HUB</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 8, color: 'rgba(139,144,168,0.5)', marginTop: 1, letterSpacing: 0.5 }}>by varun</div>
            <div style={{ width: 32, height: 2, background: 'linear-gradient(90deg, #7c5cfc, #00d4ff)', marginTop: 6, borderRadius: 1 }} />
          </div>

          {/* Nav groups */}
          <nav style={{ flex: 1, padding: '0 10px' }}>
            {NAV_GROUPS.map(group => (
              <div key={group.label} style={{ marginBottom: 16 }}>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#2a2d3e', letterSpacing: 2, padding: '0 10px', marginBottom: 4 }}>{group.label}</div>
                {group.items.map(n => (
                  <button key={n.id} onClick={() => setActive(n.id)} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px',
                    borderRadius: 8, border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left',
                    background: active === n.id ? `${n.color}18` : 'transparent',
                    color: active === n.id ? n.color : '#8b90a8',
                    fontFamily: 'Outfit', fontSize: 13, fontWeight: active === n.id ? 600 : 400,
                    transition: 'all 0.15s',
                  }}>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, width: 20, textAlign: 'center', color: active === n.id ? n.color : '#3a3e55' }}>{n.icon}</span>
                    {n.label}
                    {active === n.id && <span style={{ marginLeft: 'auto', width: 4, height: 4, borderRadius: '50%', background: n.color }} />}
                  </button>
                ))}
              </div>
            ))}
          </nav>

          {/* Profile card */}
          <div style={{ margin: '8px 10px 0', background: '#16181f', border: '1px solid #1e2030', borderRadius: 12, padding: '12px', position: 'relative' }}>
            <button onClick={openEdit} style={{
              position: 'absolute', top: 8, right: 8, background: 'transparent', border: 'none',
              cursor: 'pointer', fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55', padding: '2px 5px', borderRadius: 4,
            }}
              onMouseEnter={e => (e.currentTarget.style.color = '#7c5cfc')}
              onMouseLeave={e => (e.currentTarget.style.color = '#3a3e55')}
            >✎ edit</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: user.bio ? 8 : 0 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10, overflow: 'hidden',
                  background: user.profilePic ? 'transparent' : 'linear-gradient(135deg, #7c5cfc, #00d4ff)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Outfit', fontWeight: 800, fontSize: 16, color: '#fff',
                  border: '2px solid #1e2030',
                }}>
                  {user.profilePic ? <img src={user.profilePic} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar" /> : initial}
                </div>
                <button onClick={() => fileRef.current?.click()} style={{
                  position: 'absolute', bottom: -3, right: -3, width: 14, height: 14, borderRadius: '50%',
                  background: '#7c5cfc', border: '2px solid #16181f', cursor: 'pointer', fontSize: 7, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>✎</button>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, color: '#e8eaf0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.displayName}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{user.major} · Y{user.year}</div>
              </div>
            </div>
            {user.bio && (
              <div style={{ fontFamily: 'Outfit', fontSize: 10, color: '#8b90a8', lineHeight: 1.5, borderTop: '1px solid #1e2030', paddingTop: 8 }}>{user.bio}</div>
            )}
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePicChange} style={{ display: 'none' }} />
          </div>

          <div style={{ padding: '8px 0 10px', textAlign: 'center' }}>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: 'rgba(139,144,168,0.5)', letterSpacing: 1 }}>by varun</span>
          </div>
        </aside>

        {/* Main */}
        <main style={{ marginLeft: 228, flex: 1, minHeight: '100vh', padding: '26px 30px' }}>
          {/* Top bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
            <div>
              {active === 'dashboard' ? (
                <>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 2, marginBottom: 2 }}>// HOME</div>
                  <h1 style={{ fontFamily: 'Outfit', fontSize: 24, fontWeight: 800, color: '#e8eaf0', margin: 0 }}>
                    Welcome back, <span style={{ color: '#7c5cfc' }}>{user.displayName.split(' ')[0]}</span> 👋
                  </h1>
                </>
              ) : (
                <>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: current.color, letterSpacing: 2, marginBottom: 2 }}>
                    {`// ${current.id.toUpperCase()}`}
                  </div>
                  <h1 style={{ fontFamily: 'Outfit', fontSize: 24, fontWeight: 800, color: '#e8eaf0', margin: 0 }}>{current.label}</h1>
                </>
              )}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#8b90a8', background: '#16181f', border: '1px solid #1e2030', padding: '6px 12px', borderRadius: 6 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>

          {active === 'dashboard' && <Dashboard onNav={setActive} />}
          {active === 'analysis' && <Analysis />}
          {active === 'notes' && <Notes />}
          {active === 'planner' && <StudyPlanner />}
          {active === 'expenses' && <ExpenseTracker />}
          {active === 'quiz' && <QuizGenerator />}
          {active === 'habits' && <HabitTracker />}
          {active === 'challenges' && <Challenges />}
          {active === 'calendar' && <CalendarView />}
        </main>

        {/* Edit Profile Modal */}
        {editingProfile && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => setEditingProfile(false)}>
            <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 18, padding: 28, width: 420 }}
              onClick={e => e.stopPropagation()}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 2, marginBottom: 3 }}>// PROFILE</div>
              <div style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, color: '#e8eaf0', marginBottom: 22 }}>Edit Profile</div>

              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                <div style={{ width: 60, height: 60, borderRadius: 14, overflow: 'hidden', background: draft.profilePic ? 'transparent' : 'linear-gradient(135deg, #7c5cfc, #00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit', fontWeight: 800, fontSize: 24, color: '#fff', border: '2px solid #1e2030', flexShrink: 0 }}>
                  {draft.profilePic ? <img src={draft.profilePic} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : draft.displayName.charAt(0).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button onClick={() => fileRef.current?.click()} style={{ background: '#7c5cfc18', border: '1px solid #7c5cfc40', borderRadius: 7, padding: '6px 12px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, color: '#7c5cfc' }}>Change Photo</button>
                  {draft.profilePic && <button onClick={() => setDraft(d => ({ ...d, profilePic: null }))} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 7, padding: '4px 12px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 11, color: '#8b90a8' }}>Remove</button>}
                </div>
              </div>

              {/* Name */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>DISPLAY NAME</div>
                <input value={draft.displayName} onChange={e => setDraft(d => ({ ...d, displayName: e.target.value }))}
                  placeholder="Full name" style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, outline: 'none' }}
                  onFocus={e => (e.target.style.borderColor = '#7c5cfc')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
              </div>

              {/* Major + Year */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: 10, marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>MAJOR</div>
                  <input value={draft.major} onChange={e => setDraft(d => ({ ...d, major: e.target.value }))}
                    placeholder="e.g. CS" style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none' }}
                    onFocus={e => (e.target.style.borderColor = '#7c5cfc')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
                </div>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1, marginBottom: 5 }}>YEAR</div>
                  <input type="number" min={1} max={6} value={draft.year} onChange={e => setDraft(d => ({ ...d, year: parseInt(e.target.value) || 1 }))}
                    style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none' }}
                    onFocus={e => (e.target.style.borderColor = '#7c5cfc')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
                </div>
              </div>

              {/* Bio */}
              <div style={{ marginBottom: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 1 }}>BIO</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: bioWords > 45 ? '#f43f5e' : '#8b90a8' }}>{bioWords}/50 words</div>
                </div>
                <textarea value={draft.bio} onChange={e => {
                  const w = e.target.value.trim() === '' ? 0 : e.target.value.trim().split(/\s+/).length
                  if (w <= 50) setDraft(d => ({ ...d, bio: e.target.value }))
                }} placeholder="A short bio..." rows={3} style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '9px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, lineHeight: 1.6, outline: 'none', resize: 'none' }}
                  onFocus={e => (e.target.style.borderColor = '#7c5cfc')} onBlur={e => (e.target.style.borderColor = '#1e2030')} />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={saveProfile} style={{ flex: 1, background: 'linear-gradient(135deg, #7c5cfc, #00d4ff)', border: 'none', borderRadius: 10, padding: '11px', color: '#fff', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
                <button onClick={() => setEditingProfile(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 10, padding: '11px 16px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </UserCtx.Provider>
  )
}

