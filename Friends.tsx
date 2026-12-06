import { useState } from 'react'

type Friend = { id: number; name: string; username: string; major: string; year: number; status: 'online' | 'away' | 'offline'; avatar: string; color: string; studyHours: number; streak: number; points: number }

const STATUS_COLOR = { online: '#22d3a0', away: '#f59e0b', offline: '#3a3e55' }

const INIT_FRIENDS: Friend[] = [
  { id: 1, name: 'Priya Sharma', username: 'priyasharma', major: 'CS', year: 3, status: 'online', avatar: 'P', color: '#7c5cfc', studyHours: 34, streak: 15, points: 2840 },
  { id: 2, name: 'James Liu', username: 'jamesliu', major: 'Math', year: 2, status: 'online', avatar: 'J', color: '#f43f5e', studyHours: 28, streak: 8, points: 2100 },
  { id: 3, name: 'Sofia Ahmed', username: 'sofiaahmed', major: 'Physics', year: 4, status: 'away', avatar: 'S', color: '#00d4ff', studyHours: 41, streak: 22, points: 3400 },
  { id: 4, name: 'Marcus Osei', username: 'marcosei', major: 'CS', year: 3, status: 'offline', avatar: 'M', color: '#22d3a0', studyHours: 19, streak: 5, points: 1560 },
  { id: 5, name: 'Yuki Tanaka', username: 'yukitanaka', major: 'EE', year: 1, status: 'online', avatar: 'Y', color: '#fb923c', studyHours: 22, streak: 3, points: 980 },
]

const REQUESTS = [
  { name: 'Aria Patel', username: 'ariapatel', major: 'Bio', year: 2, avatar: 'A', color: '#f59e0b' },
  { name: 'Carlos Rivera', username: 'carlosrivera', major: 'CS', year: 3, avatar: 'C', color: '#7c5cfc' },
]

const SUGGESTIONS = [
  { name: 'Kai Nguyen', username: 'kainguyen', major: 'CS', year: 3, avatar: 'K', color: '#f43f5e' },
  { name: 'Zara Hassan', username: 'zarahassan', major: 'Math', year: 2, avatar: 'Z', color: '#00d4ff' },
  { name: 'Leo Park', username: 'leopark', major: 'CS', year: 3, avatar: 'L', color: '#fb923c' },
]

type Tab = 'friends' | 'leaderboard' | 'requests'

// You
const ME = { name: 'Alex Chen', username: 'alexchen', studyHours: 22.5, streak: 12, points: 1920 }

export default function Friends() {
  const [friends, setFriends] = useState<Friend[]>(INIT_FRIENDS)
  const [requests, setRequests] = useState(REQUESTS)
  const [tab, setTab] = useState<Tab>('friends')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [addQuery, setAddQuery] = useState('')
  const [addSent, setAddSent] = useState(false)

  function acceptRequest(name: string) {
    const req = requests.find(r => r.name === name)!
    setFriends(prev => [...prev, { id: Date.now(), name: req.name, username: req.username, major: req.major, year: req.year, status: 'online', avatar: req.avatar, color: req.color, studyHours: 0, streak: 0, points: 0 }])
    setRequests(prev => prev.filter(r => r.name !== name))
  }

  function declineRequest(name: string) { setRequests(prev => prev.filter(r => r.name !== name)) }
  function removeFriend(id: number) { setFriends(prev => prev.filter(f => f.id !== id)) }

  const filtered = friends.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.username.toLowerCase().includes(search.toLowerCase())
  )

  // Leaderboard: merge me + friends, sort by points
  const leaderboard = [
    { name: ME.name, username: ME.username, points: ME.points, studyHours: ME.studyHours, streak: ME.streak, avatar: 'A', color: '#7c5cfc', isMe: true },
    ...friends.map(f => ({ ...f, isMe: false })),
  ].sort((a, b) => b.points - a.points)

  const TAB_LABELS: { id: Tab; label: string }[] = [
    { id: 'friends', label: 'Friends' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'requests', label: `Requests${requests.length > 0 ? ` (${requests.length})` : ''}` },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: '#111218', border: '1px solid #1e2030', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {TAB_LABELS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '7px 16px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontFamily: 'Outfit', fontSize: 13, fontWeight: tab === t.id ? 600 : 400,
              background: tab === t.id ? '#22d3a0' : 'transparent',
              color: tab === t.id ? '#0a0b0f' : '#8b90a8',
            }}>{t.label}</button>
          ))}
        </div>

        {/* Friends tab */}
        {tab === 'friends' && (
          <>
            <div style={{ display: 'flex', gap: 10 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or @username…"
                style={{ flex: 1, background: '#111218', border: '1px solid #1e2030', borderRadius: 9, padding: '9px 14px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none' }} />
              <button onClick={() => { setAddQuery(''); setAddSent(false); setShowAddModal(true) }} style={{ background: '#22d3a0', border: 'none', borderRadius: 9, padding: '9px 18px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ Add Friend</button>
            </div>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {[
                { label: 'Friends', value: friends.length, color: '#22d3a0' },
                { label: 'Online Now', value: friends.filter(f => f.status === 'online').length, color: '#7c5cfc' },
                { label: 'Requests', value: requests.length, color: '#f59e0b' },
              ].map(s => (
                <div key={s.label} style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 10, padding: '12px 16px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: s.color }} />
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2, marginBottom: 4 }}>{s.label.toUpperCase()}</div>
                  <div style={{ fontFamily: 'Outfit', fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '10px 18px', borderBottom: '1px solid #1e2030', background: '#16181f' }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', letterSpacing: 2 }}>ALL FRIENDS — {filtered.length}</span>
              </div>
              {filtered.map(f => (
                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 18px', borderBottom: '1px solid #1e2030', transition: 'background 0.12s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#16181f')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 11, background: `linear-gradient(135deg, ${f.color}, ${f.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit', fontSize: 16, fontWeight: 700, color: '#fff' }}>{f.avatar}</div>
                    <div style={{ position: 'absolute', bottom: -2, right: -2, width: 10, height: 10, borderRadius: '50%', background: STATUS_COLOR[f.status], border: '2px solid #111218' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0' }}>{f.name}</div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>@{f.username} · {f.major} · Y{f.year}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#7c5cfc' }}>{f.streak}🔥</div>
                      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>{f.studyHours}h</div>
                    </div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: STATUS_COLOR[f.status], background: `${STATUS_COLOR[f.status]}18`, padding: '2px 7px', borderRadius: 4 }}>{f.status.toUpperCase()}</div>
                    <button onClick={() => removeFriend(f.id)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 11, color: '#8b90a8' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#f43f5e'; e.currentTarget.style.color = '#f43f5e' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e2030'; e.currentTarget.style.color = '#8b90a8' }}>Remove</button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <div style={{ padding: 32, textAlign: 'center', color: '#3a3e55', fontFamily: 'Outfit', fontSize: 14 }}>No friends found</div>}
            </div>
          </>
        )}

        {/* Leaderboard tab */}
        {tab === 'leaderboard' && (
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #1e2030', background: '#16181f', display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, color: '#e8eaf0' }}>Friends Leaderboard</div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8' }}>THIS WEEK · POINTS</div>
            </div>
            {leaderboard.map((f, rank) => {
              const medal = rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : null
              return (
                <div key={f.username} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px',
                  borderBottom: '1px solid #1e2030',
                  background: f.isMe ? '#7c5cfc08' : 'transparent',
                  borderLeft: f.isMe ? '3px solid #7c5cfc' : '3px solid transparent',
                }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: rank < 3 ? 18 : 14, width: 32, textAlign: 'center', color: rank < 3 ? '#fff' : '#3a3e55' }}>
                    {medal || `#${rank + 1}`}
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${f.color}, ${f.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{f.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: f.isMe ? '#7c5cfc' : '#e8eaf0' }}>
                      {f.name} {f.isMe && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#7c5cfc' }}>(you)</span>}
                    </div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>@{f.username} · {f.studyHours}h studied · {f.streak}🔥 streak</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: rank === 0 ? '#f59e0b' : rank === 1 ? '#8b90a8' : rank === 2 ? '#fb923c' : '#e8eaf0' }}>{f.points.toLocaleString()}</div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>pts</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Requests tab */}
        {tab === 'requests' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {requests.length === 0 ? (
              <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '40px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 14, color: '#3a3e55' }}>No pending friend requests</div>
              </div>
            ) : requests.map(r => (
              <div key={r.name} style={{ background: '#111218', border: '1px solid #f59e0b20', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: `linear-gradient(135deg, ${r.color}, ${r.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{r.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, color: '#e8eaf0' }}>{r.name}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8' }}>@{r.username} · {r.major} · Year {r.year}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => acceptRequest(r.name)} style={{ background: '#22d3a0', border: 'none', borderRadius: 8, padding: '7px 16px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Accept</button>
                  <button onClick={() => declineRequest(r.name)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 8, padding: '7px 14px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 12, cursor: 'pointer' }}>Decline</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '16px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, color: '#e8eaf0', marginBottom: 4 }}>People You May Know</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#8b90a8', marginBottom: 14 }}>Same courses or major</div>
          {SUGGESTIONS.map(s => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg, ${s.color}, ${s.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{s.avatar}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, color: '#e8eaf0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: '#8b90a8' }}>@{s.username} · {s.major}</div>
              </div>
              <button style={{ background: '#22d3a018', border: '1px solid #22d3a040', borderRadius: 6, padding: '4px 9px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 11, color: '#22d3a0' }}>Add</button>
            </div>
          ))}
        </div>

        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '16px' }}>
          <div style={{ fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, color: '#e8eaf0', marginBottom: 14 }}>Your Stats</div>
          {[
            { label: 'Study Hours', value: `${ME.studyHours}h`, color: '#7c5cfc' },
            { label: 'Streak', value: `${ME.streak} days 🔥`, color: '#fb923c' },
            { label: 'Points', value: ME.points.toLocaleString(), color: '#f59e0b' },
            { label: 'Rank', value: `#${leaderboard.findIndex(l => l.isMe) + 1} of ${leaderboard.length}`, color: '#22d3a0' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e2030' }}>
              <span style={{ fontFamily: 'Outfit', fontSize: 12, color: '#8b90a8' }}>{s.label}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Friend Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowAddModal(false)}>
          <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28, width: 380 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: 'Outfit', fontSize: 18, fontWeight: 700, color: '#e8eaf0', marginBottom: 6 }}>Add a Friend</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#8b90a8', marginBottom: 18 }}>Search by @username or full name</div>
            {!addSent ? (
              <>
                <input value={addQuery} onChange={e => setAddQuery(e.target.value)} placeholder="@username or Full Name"
                  style={{ width: '100%', background: '#16181f', border: '1px solid #22d3a060', borderRadius: 8, padding: '10px 14px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none', marginBottom: 14 }} autoFocus />
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => { if (addQuery.trim()) setAddSent(true) }} style={{ flex: 1, background: '#22d3a0', border: 'none', borderRadius: 9, padding: '10px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Send Request</button>
                  <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: '1px solid #1e2030', borderRadius: 9, padding: '10px 14px', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13 }}>Cancel</button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>✅</div>
                <div style={{ fontFamily: 'Outfit', fontSize: 15, fontWeight: 600, color: '#22d3a0', marginBottom: 6 }}>Request Sent!</div>
                <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#8b90a8', marginBottom: 20 }}>Friend request sent to <strong>{addQuery}</strong></div>
                <button onClick={() => setShowAddModal(false)} style={{ background: '#22d3a0', border: 'none', borderRadius: 9, padding: '9px 24px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Done</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
