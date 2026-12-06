import { useState } from 'react'

type Note = { id: number; title: string; content: string; tag: string; date: string; pinned: boolean; color: string }

const TAGS = ['All', 'Lecture', 'Assignment', 'Research', 'Personal', 'Math', 'CS']
const TAG_COLORS: Record<string, string> = {
  Lecture: '#7c5cfc', Assignment: '#f43f5e', Research: '#00d4ff',
  Personal: '#fb923c', Math: '#22d3a0', CS: '#f59e0b',
}

const INIT_NOTES: Note[] = [
  { id: 1, title: 'Big-O Complexity Cheatsheet', content: 'O(1) constant, O(log n) binary search, O(n) linear scan, O(n log n) merge sort, O(n²) bubble sort, O(2^n) backtracking.\n\nSpace complexity follows same rules but tracks memory allocation rather than time steps.', tag: 'CS', date: 'Aug 8', pinned: true, color: '#f59e0b' },
  { id: 2, title: 'Eigenvalue Theorem Notes', content: 'For matrix A, λ is an eigenvalue if det(A - λI) = 0. The characteristic polynomial gives all eigenvalues.\n\nEigenvectors span the eigenspace for each λ. Key insight: symmetric matrices always have real eigenvalues.', tag: 'Math', date: 'Aug 7', pinned: true, color: '#22d3a0' },
  { id: 3, title: 'Thesis Research Sources', content: 'Smith et al. (2023) — Neural architecture search.\nWang (2022) — Attention mechanisms survey.\nChen & Liu (2024) — Transformer efficiency.\n\nNeed to find more papers on knowledge distillation.', tag: 'Research', date: 'Aug 5', pinned: false, color: '#00d4ff' },
  { id: 4, title: 'Lecture: OS Scheduling', content: 'FCFS non-preemptive, convoy effect. SJF optimal average waiting time but requires future knowledge.\n\nRound Robin: time quantum 10-100ms, context switch overhead. Priority scheduling — starvation problem, aging solution.', tag: 'Lecture', date: 'Aug 4', pinned: false, color: '#7c5cfc' },
  { id: 5, title: 'Assignment 3 Plan', content: '1. Implement heap sort in-place O(n log n)\n2. Analyze worst-case for quicksort\n3. Write test cases for edge cases (empty, single, sorted, reverse-sorted)\n\nDue Thursday midnight.', tag: 'Assignment', date: 'Aug 3', pinned: false, color: '#f43f5e' },
]

const COLORS = ['#7c5cfc', '#f43f5e', '#22d3a0', '#f59e0b', '#00d4ff', '#fb923c']

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>(INIT_NOTES)
  const [activeTag, setActiveTag] = useState('All')
  const [selected, setSelected] = useState<Note | null>(INIT_NOTES[0])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')

  const filtered = notes.filter(n =>
    (activeTag === 'All' || n.tag === activeTag) &&
    (n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
  ).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))

  function addNote() {
    const n: Note = {
      id: Date.now(), title: 'Untitled Note', content: '',
      tag: 'Personal', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      pinned: false, color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }
    setNotes(prev => [n, ...prev])
    setSelected(n)
    setEditing(true)
    setEditTitle(n.title)
    setEditContent(n.content)
  }

  function saveEdit() {
    if (!selected) return
    const updated = notes.map(n => n.id === selected.id ? { ...n, title: editTitle, content: editContent } : n)
    setNotes(updated)
    setSelected({ ...selected, title: editTitle, content: editContent })
    setEditing(false)
  }

  function togglePin(id: number) {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
    if (selected?.id === id) setSelected(s => s ? { ...s, pinned: !s.pinned } : s)
  }

  function deleteNote(id: number) {
    setNotes(prev => prev.filter(n => n.id !== id))
    setSelected(null)
  }

  function changeColor(id: number, color: string) {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, color } : n))
    if (selected?.id === id) setSelected(s => s ? { ...s, color } : s)
  }

  const wordCount = selected ? selected.content.trim().split(/\s+/).filter(Boolean).length : 0

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 0, height: 'calc(100vh - 140px)', background: '#111218', border: '1px solid #1e2030', borderRadius: 14, overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{ borderRight: '1px solid #1e2030', display: 'flex', flexDirection: 'column', background: '#0e1015' }}>
        {/* Top actions */}
        <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid #1e2030' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
              style={{ flex: 1, background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '7px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
            <button onClick={() => setViewMode(v => v === 'list' ? 'grid' : 'list')} style={{
              background: '#16181f', border: '1px solid #1e2030', borderRadius: 7, padding: '7px 9px',
              color: '#8b90a8', cursor: 'pointer', fontSize: 12,
            }}>{viewMode === 'list' ? '⊞' : '☰'}</button>
          </div>
          <button onClick={addNote} style={{ width: '100%', background: '#7c5cfc', border: 'none', borderRadius: 7, padding: '8px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            + New Note
          </button>
        </div>

        {/* Tags */}
        <div style={{ padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 4, borderBottom: '1px solid #1e2030' }}>
          {TAGS.map(t => (
            <button key={t} onClick={() => setActiveTag(t)} style={{
              padding: '3px 7px', borderRadius: 4, border: 'none', cursor: 'pointer',
              fontFamily: 'JetBrains Mono', fontSize: 8, letterSpacing: 0.5,
              background: activeTag === t ? (TAG_COLORS[t] || '#7c5cfc') : '#16181f',
              color: activeTag === t ? '#fff' : '#8b90a8',
            }}>{t.toUpperCase()}</button>
          ))}
        </div>

        {/* Notes list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {viewMode === 'list' ? (
            filtered.map(n => (
              <button key={n.id} onClick={() => { setSelected(n); setEditing(false) }} style={{
                width: '100%', textAlign: 'left', padding: '10px 11px', borderRadius: 9,
                background: selected?.id === n.id ? `${n.color}12` : 'transparent',
                border: selected?.id === n.id ? `1px solid ${n.color}40` : '1px solid transparent',
                cursor: 'pointer', marginBottom: 3,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <div style={{ width: 3, height: 20, borderRadius: 2, background: n.color, flexShrink: 0 }} />
                  {n.pinned && <span style={{ fontSize: 8 }}>📌</span>}
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: TAG_COLORS[n.tag] || '#7c5cfc', background: `${TAG_COLORS[n.tag] || '#7c5cfc'}18`, padding: '1px 5px', borderRadius: 3 }}>{n.tag.toUpperCase()}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: '#3a3e55', marginLeft: 'auto' }}>{n.date}</span>
                </div>
                <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, color: '#e8eaf0', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
                <div style={{ fontFamily: 'Outfit', fontSize: 10, color: '#8b90a8', overflow: 'hidden', maxHeight: 28, lineHeight: 1.4 }}>{n.content.slice(0, 70)}…</div>
              </button>
            ))
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {filtered.map(n => (
                <button key={n.id} onClick={() => { setSelected(n); setEditing(false) }} style={{
                  textAlign: 'left', padding: '10px', borderRadius: 9,
                  background: `${n.color}10`,
                  border: `1px solid ${selected?.id === n.id ? n.color : `${n.color}30`}`,
                  cursor: 'pointer',
                }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 11, fontWeight: 700, color: '#e8eaf0', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: 7, color: TAG_COLORS[n.tag] || n.color }}>{n.tag.toUpperCase()}</div>
                </button>
              ))}
            </div>
          )}
          {filtered.length === 0 && (
            <div style={{ padding: 20, textAlign: 'center', color: '#3a3e55', fontFamily: 'Outfit', fontSize: 13 }}>No notes found</div>
          )}
        </div>

        {/* Stats footer */}
        <div style={{ padding: '10px 14px', borderTop: '1px solid #1e2030', display: 'flex', gap: 12 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>{notes.length} notes</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>{notes.filter(n => n.pinned).length} pinned</span>
        </div>
      </div>

      {/* Editor */}
      <div style={{ display: 'flex', flexDirection: 'column', background: '#111218' }}>
        {selected ? (
          <>
            {/* Toolbar */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #1e2030', display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Color dots */}
              <div style={{ display: 'flex', gap: 5 }}>
                {COLORS.map(c => (
                  <button key={c} onClick={() => changeColor(selected.id, c)} style={{
                    width: 14, height: 14, borderRadius: '50%', background: c, border: selected.color === c ? '2px solid #fff' : '2px solid transparent', cursor: 'pointer',
                  }} />
                ))}
              </div>

              <div style={{ flex: 1 }}>
                {editing ? (
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} style={{
                    width: '100%', background: 'transparent', border: 'none',
                    fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#e8eaf0', outline: 'none',
                  }} />
                ) : (
                  <div style={{ fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#e8eaf0' }}>{selected.title}</div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {/* Tag selector */}
                {editing && (
                  <select value={selected.tag} onChange={e => {
                    const updated = notes.map(n => n.id === selected.id ? { ...n, tag: e.target.value } : n)
                    setNotes(updated); setSelected({ ...selected, tag: e.target.value })
                  }} style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 6, padding: '4px 8px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 11, outline: 'none' }}>
                    {TAGS.filter(t => t !== 'All').map(t => <option key={t}>{t}</option>)}
                  </select>
                )}
                <button onClick={() => togglePin(selected.id)} style={{
                  background: '#16181f', border: '1px solid #1e2030', borderRadius: 6, padding: '5px 8px', cursor: 'pointer',
                  fontFamily: 'JetBrains Mono', fontSize: 10, color: selected.pinned ? '#f59e0b' : '#3a3e55',
                }}>📌</button>
                {editing ? (
                  <button onClick={saveEdit} style={{ background: '#22d3a0', border: 'none', borderRadius: 6, padding: '5px 14px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12, fontWeight: 600, color: '#0a0b0f' }}>Save</button>
                ) : (
                  <button onClick={() => { setEditing(true); setEditTitle(selected.title); setEditContent(selected.content) }} style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 12, color: '#e8eaf0' }}>Edit</button>
                )}
                <button onClick={() => deleteNote(selected.id)} style={{ background: '#f43f5e12', border: '1px solid #f43f5e30', borderRadius: 6, padding: '5px 9px', cursor: 'pointer', fontFamily: 'JetBrains Mono', fontSize: 10, color: '#f43f5e' }}>✕</button>
              </div>
            </div>

            {/* Note meta */}
            <div style={{ padding: '8px 20px', borderBottom: '1px solid #1e2030', display: 'flex', gap: 16, background: '#0e1015' }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>📅 {selected.date}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: TAG_COLORS[selected.tag] || '#7c5cfc' }}>🏷 {selected.tag}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>{wordCount} words</span>
              {selected.pinned && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#f59e0b' }}>📌 Pinned</span>}
            </div>

            {/* Content area */}
            <div style={{ flex: 1, padding: '22px 26px', overflowY: 'auto' }}>
              {editing ? (
                <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
                  style={{ width: '100%', height: '100%', background: 'transparent', border: 'none', fontFamily: 'Outfit', fontSize: 15, lineHeight: 1.85, color: '#e8eaf0', outline: 'none', resize: 'none' }}
                  placeholder="Start writing your note…" />
              ) : (
                <div style={{ fontFamily: 'Outfit', fontSize: 15, lineHeight: 1.85, color: '#c8cad8', whiteSpace: 'pre-wrap' }}>
                  {selected.content || <span style={{ color: '#3a3e55', fontStyle: 'italic' }}>Empty note. Click Edit to start writing.</span>}
                </div>
              )}
            </div>

            {/* Bottom bar */}
            <div style={{ padding: '8px 20px', borderTop: '1px solid #1e2030', display: 'flex', alignItems: 'center', gap: 3 }}>
              {COLORS.map(c => (
                <div key={c} style={{ width: 4, height: 4, borderRadius: '50%', background: c, opacity: selected.color === c ? 1 : 0.2 }} />
              ))}
              <div style={{ flex: 1 }} />
              {editing && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3a3e55' }}>Press Save when done · {editContent.trim().split(/\s+/).filter(Boolean).length} words</span>}
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 32, color: '#1e2030' }}>✎</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 15, color: '#3a3e55' }}>Select a note or create a new one</div>
            <button onClick={addNote} style={{ background: '#7c5cfc', border: 'none', borderRadius: 9, padding: '10px 20px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>+ New Note</button>
          </div>
        )}
      </div>
    </div>
  )
}
