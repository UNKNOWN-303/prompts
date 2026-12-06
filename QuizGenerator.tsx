import { useState } from 'react'

type Question = { q: string; options: string[]; answer: number; explanation: string }
type Mode = 'home' | 'preset' | 'create' | 'playing' | 'results'

const QUIZ_BANK: Record<string, Question[]> = {
  'Data Structures': [
    { q: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], answer: 1, explanation: 'Binary search halves the search space each iteration, giving O(log n) time.' },
    { q: 'Which data structure uses LIFO order?', options: ['Queue', 'Heap', 'Stack', 'Linked List'], answer: 2, explanation: 'Stack uses Last-In-First-Out (LIFO) ordering.' },
    { q: 'Worst-case time complexity of quicksort?', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 2, explanation: 'When the pivot is always the min or max, quicksort degrades to O(n²).' },
    { q: 'Height of a complete binary tree with n nodes?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(√n)'], answer: 1, explanation: 'A complete binary tree has height floor(log₂ n).' },
    { q: 'Which traversal visits root first?', options: ['Inorder', 'Postorder', 'Levelorder', 'Preorder'], answer: 3, explanation: 'Preorder: root → left → right.' },
  ],
  'Linear Algebra': [
    { q: 'A matrix is invertible iff its determinant is:', options: ['Equal to 1', 'Non-zero', 'Positive', 'Even'], answer: 1, explanation: 'A square matrix is invertible iff det(A) ≠ 0.' },
    { q: 'Rank of the 3×3 identity matrix?', options: ['0', '1', '2', '3'], answer: 3, explanation: 'The identity matrix has 3 linearly independent rows, so rank = 3.' },
    { q: 'Two vectors are orthogonal if their dot product is:', options: ['1', '-1', '0', 'Equal'], answer: 2, explanation: 'Orthogonal vectors have dot product = 0.' },
    { q: 'Eigenvalues of a diagonal matrix are:', options: ['All zeros', 'Its diagonal entries', 'Always real', 'Always distinct'], answer: 1, explanation: 'Eigenvalues of a diagonal matrix are exactly its diagonal entries.' },
    { q: 'Which decomposition reveals rank most reliably?', options: ['LU', 'QR', 'SVD', 'Cholesky'], answer: 2, explanation: 'SVD is numerically stable and directly reveals rank.' },
  ],
  'Physics 101': [
    { q: "Newton's second law: F = ?", options: ['mv', 'ma', 'mgh', 'mv²/r'], answer: 1, explanation: 'F = ma.' },
    { q: 'Unit of electric charge?', options: ['Volt', 'Ampere', 'Coulomb', 'Ohm'], answer: 2, explanation: 'SI unit of charge is the Coulomb.' },
    { q: 'Speed of light in vacuum?', options: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], answer: 1, explanation: 'c ≈ 2.998 × 10⁸ m/s.' },
    { q: 'Projectile range is maximum at:', options: ['30°', '45°', '60°', '90°'], answer: 1, explanation: 'R = v²sin(2θ)/g is maximized at θ = 45°.' },
    { q: 'Work = ?', options: ['F × t', 'F × d', 'm × a', 'F / d'], answer: 1, explanation: 'Work = Force × displacement.' },
  ],
}

const SUBJECTS = Object.keys(QUIZ_BANK)
const OPT_LABELS = ['A', 'B', 'C', 'D']

export default function QuizGenerator() {
  const [mode, setMode] = useState<Mode>('home')
  const [subject, setSubject] = useState(SUBJECTS[0])
  const [questions, setQuestions] = useState<Question[]>([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState<number[]>([])

  // Create quiz state
  const [quizTitle, setQuizTitle] = useState('')
  const [customQs, setCustomQs] = useState<Question[]>([
    { q: '', options: ['', '', '', ''], answer: 0, explanation: '' },
  ])

  function startPreset() {
    const qs = [...QUIZ_BANK[subject]].sort(() => Math.random() - 0.5)
    setQuestions(qs); setCurrent(0); setSelected(null); setConfirmed(false); setScore(0); setWrong([])
    setMode('playing')
  }

  function startCustom() {
    const valid = customQs.filter(q => q.q.trim() && q.options.every(o => o.trim()))
    if (valid.length === 0) return
    setQuestions(valid); setCurrent(0); setSelected(null); setConfirmed(false); setScore(0); setWrong([])
    setMode('playing')
  }

  function confirm() {
    if (selected === null) return
    setConfirmed(true)
    if (selected === questions[current].answer) setScore(s => s + 1)
    else setWrong(w => [...w, current])
  }

  function next() {
    if (current + 1 >= questions.length) { setMode('results'); return }
    setCurrent(c => c + 1); setSelected(null); setConfirmed(false)
  }

  function addCustomQ() {
    setCustomQs(prev => [...prev, { q: '', options: ['', '', '', ''], answer: 0, explanation: '' }])
  }

  function removeCustomQ(i: number) {
    setCustomQs(prev => prev.filter((_, j) => j !== i))
  }

  function updateQ(i: number, field: keyof Question, value: any) {
    setCustomQs(prev => prev.map((q, j) => j === i ? { ...q, [field]: value } : q))
  }

  function updateOpt(qi: number, oi: number, value: string) {
    setCustomQs(prev => prev.map((q, j) => j === qi ? { ...q, options: q.options.map((o, k) => k === oi ? value : o) } : q))
  }

  if (mode === 'home') return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <button onClick={() => setMode('preset')} style={{
          background: '#111218', border: '2px solid #7c5cfc30', borderRadius: 14, padding: '28px 24px',
          cursor: 'pointer', textAlign: 'left', transition: 'border-color 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = '#7c5cfc')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = '#7c5cfc30')}>
          <div style={{ fontSize: 28, marginBottom: 10 }}>⚡</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#e8eaf0', marginBottom: 6 }}>Quick Quiz</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#8b90a8', lineHeight: 1.5 }}>Choose a subject and get 5 random questions instantly.</div>
          <div style={{ marginTop: 14, fontFamily: 'JetBrains Mono', fontSize: 9, color: '#7c5cfc', letterSpacing: 1 }}>SELECT SUBJECT →</div>
        </button>
        <button onClick={() => setMode('create')} style={{
          background: '#111218', border: '2px solid #f43f5e30', borderRadius: 14, padding: '28px 24px',
          cursor: 'pointer', textAlign: 'left', transition: 'border-color 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = '#f43f5e')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = '#f43f5e30')}>
          <div style={{ fontSize: 28, marginBottom: 10 }}>✏️</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 17, fontWeight: 700, color: '#e8eaf0', marginBottom: 6 }}>Create Your Quiz</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#8b90a8', lineHeight: 1.5 }}>Build a custom quiz with your own questions, options, and answers.</div>
          <div style={{ marginTop: 14, fontFamily: 'JetBrains Mono', fontSize: 9, color: '#f43f5e', letterSpacing: 1 }}>BUILD QUIZ →</div>
        </button>
      </div>
      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 12, padding: '16px 20px' }}>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#8b90a8', letterSpacing: 2, marginBottom: 10 }}>AVAILABLE QUESTION BANKS</div>
        {SUBJECTS.map(s => (
          <div key={s} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e2030' }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 14, color: '#e8eaf0' }}>{s}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#7c5cfc' }}>{QUIZ_BANK[s].length} questions</span>
          </div>
        ))}
      </div>
    </div>
  )

  if (mode === 'preset') return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <button onClick={() => setMode('home')} style={{ background: 'transparent', border: 'none', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13, marginBottom: 20, padding: 0 }}>← Back</button>
      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28 }}>
        <div style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, color: '#e8eaf0', marginBottom: 20 }}>Quick Quiz</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          {SUBJECTS.map(s => (
            <button key={s} onClick={() => setSubject(s)} style={{
              padding: '13px 18px', borderRadius: 10, border: `2px solid ${subject === s ? '#7c5cfc' : '#1e2030'}`,
              background: subject === s ? '#7c5cfc18' : '#16181f', color: subject === s ? '#7c5cfc' : '#8b90a8',
              fontFamily: 'Outfit', fontSize: 14, fontWeight: subject === s ? 600 : 400, cursor: 'pointer',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span>{s}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10 }}>{QUIZ_BANK[s].length} qs</span>
            </button>
          ))}
        </div>
        <button onClick={startPreset} style={{ width: '100%', background: 'linear-gradient(135deg, #7c5cfc, #f43f5e)', border: 'none', borderRadius: 10, padding: '13px', color: '#fff', fontFamily: 'Outfit', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
          Start Quiz — {subject}
        </button>
      </div>
    </div>
  )

  if (mode === 'create') return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <button onClick={() => setMode('home')} style={{ background: 'transparent', border: 'none', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13, marginBottom: 20, padding: 0 }}>← Back</button>
      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28 }}>
        <div style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, color: '#e8eaf0', marginBottom: 6 }}>Create Your Quiz</div>
        <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#8b90a8', marginBottom: 20 }}>Add questions, set the correct answer, then play it yourself or share with friends.</div>
        <input value={quizTitle} onChange={e => setQuizTitle(e.target.value)} placeholder="Quiz title (optional)"
          style={{ width: '100%', background: '#16181f', border: '1px solid #1e2030', borderRadius: 8, padding: '10px 14px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 14, fontWeight: 600, outline: 'none', marginBottom: 20 }} />

        {customQs.map((cq, qi) => (
          <div key={qi} style={{ background: '#16181f', border: '1px solid #1e2030', borderRadius: 12, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#f43f5e', letterSpacing: 1 }}>Q{qi + 1}</div>
              {customQs.length > 1 && (
                <button onClick={() => removeCustomQ(qi)} style={{ background: 'transparent', border: 'none', color: '#3a3e55', cursor: 'pointer', fontSize: 12 }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#f43f5e')} onMouseLeave={e => (e.currentTarget.style.color = '#3a3e55')}>✕ Remove</button>
              )}
            </div>
            <input value={cq.q} onChange={e => updateQ(qi, 'q', e.target.value)} placeholder="Question text"
              style={{ width: '100%', background: '#111218', border: '1px solid #1e2030', borderRadius: 7, padding: '8px 12px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 13, outline: 'none', marginBottom: 10 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              {cq.options.map((opt, oi) => (
                <div key={oi} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button onClick={() => updateQ(qi, 'answer', oi)} style={{
                    width: 24, height: 24, borderRadius: 6, border: 'none', cursor: 'pointer', flexShrink: 0,
                    background: cq.answer === oi ? '#22d3a0' : '#2a2d3e',
                    color: cq.answer === oi ? '#0a0b0f' : '#8b90a8',
                    fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700,
                  }}>{OPT_LABELS[oi]}</button>
                  <input value={opt} onChange={e => updateOpt(qi, oi, e.target.value)} placeholder={`Option ${OPT_LABELS[oi]}`}
                    style={{ flex: 1, background: '#111218', border: `1px solid ${cq.answer === oi ? '#22d3a030' : '#1e2030'}`, borderRadius: 6, padding: '6px 10px', color: '#e8eaf0', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
                </div>
              ))}
            </div>
            <input value={cq.explanation} onChange={e => updateQ(qi, 'explanation', e.target.value)} placeholder="Explanation (optional)"
              style={{ width: '100%', background: '#111218', border: '1px solid #1e2030', borderRadius: 7, padding: '7px 12px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 12, outline: 'none' }} />
          </div>
        ))}

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button onClick={addCustomQ} style={{ background: 'transparent', border: '1px dashed #2a2d3e', borderRadius: 8, padding: '9px 18px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 13, cursor: 'pointer', flex: 1 }}>+ Add Question</button>
          <button onClick={startCustom} style={{ background: '#f43f5e', border: 'none', borderRadius: 8, padding: '9px 22px', color: '#fff', fontFamily: 'Outfit', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            Play Quiz ({customQs.filter(q => q.q.trim()).length} questions)
          </button>
        </div>
      </div>
    </div>
  )

  if (mode === 'results') {
    const pct = Math.round((score / questions.length) * 100)
    const grade = pct >= 90 ? 'A' : pct >= 80 ? 'B' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F'
    const gc = pct >= 80 ? '#22d3a0' : pct >= 60 ? '#f59e0b' : '#f43f5e'
    return (
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 32, textAlign: 'center' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 72, fontWeight: 700, color: gc, lineHeight: 1, marginBottom: 8 }}>{grade}</div>
          <div style={{ fontFamily: 'Outfit', fontSize: 20, color: '#e8eaf0', marginBottom: 4 }}>{score}/{questions.length} correct</div>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: gc, marginBottom: 28 }}>{pct}%</div>
          {wrong.length > 0 && (
            <div style={{ textAlign: 'left', marginBottom: 24 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#f43f5e', letterSpacing: 2, marginBottom: 10 }}>REVIEW MISTAKES</div>
              {wrong.map(i => (
                <div key={i} style={{ background: '#f43f5e08', border: '1px solid #f43f5e20', borderRadius: 10, padding: '12px 14px', marginBottom: 8, textAlign: 'left' }}>
                  <div style={{ fontFamily: 'Outfit', fontSize: 13, fontWeight: 600, color: '#e8eaf0', marginBottom: 4 }}>{questions[i].q}</div>
                  <div style={{ fontFamily: 'Outfit', fontSize: 12, color: '#22d3a0', marginBottom: 2 }}>✓ {questions[i].options[questions[i].answer]}</div>
                  {questions[i].explanation && <div style={{ fontFamily: 'Outfit', fontSize: 11, color: '#8b90a8' }}>{questions[i].explanation}</div>}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setCurrent(0); setSelected(null); setConfirmed(false); setScore(0); setWrong([]); setMode('playing') }} style={{ flex: 1, background: '#7c5cfc', border: 'none', borderRadius: 10, padding: '12px', color: '#fff', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Retry</button>
            <button onClick={() => setMode('home')} style={{ flex: 1, background: '#16181f', border: '1px solid #1e2030', borderRadius: 10, padding: '12px', color: '#8b90a8', fontFamily: 'Outfit', fontSize: 14, cursor: 'pointer' }}>Home</button>
          </div>
        </div>
      </div>
    )
  }

  // Playing
  const q = questions[current]
  return (
    <div style={{ maxWidth: 660, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setMode('home')} style={{ background: 'transparent', border: 'none', color: '#8b90a8', cursor: 'pointer', fontFamily: 'Outfit', fontSize: 13, padding: 0 }}>← Exit</button>
        <div style={{ flex: 1, background: '#16181f', borderRadius: 4, height: 4, overflow: 'hidden' }}>
          <div style={{ width: `${(current / questions.length) * 100}%`, height: '100%', background: '#f43f5e', transition: 'width 0.3s' }} />
        </div>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#8b90a8' }}>{current + 1}/{questions.length}</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#22d3a0' }}>+{score}</span>
      </div>

      <div style={{ background: '#111218', border: '1px solid #1e2030', borderRadius: 16, padding: 28 }}>
        <div style={{ fontFamily: 'Outfit', fontSize: 20, fontWeight: 700, color: '#e8eaf0', lineHeight: 1.4, marginBottom: 24 }}>{q.q}</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {q.options.map((opt, i) => {
            let bg = '#16181f', border = '#1e2030', col = '#e8eaf0'
            if (confirmed) {
              if (i === q.answer) { bg = '#22d3a018'; border = '#22d3a0'; col = '#22d3a0' }
              else if (i === selected && i !== q.answer) { bg = '#f43f5e12'; border = '#f43f5e'; col = '#f43f5e' }
              else col = '#3a3e55'
            } else if (selected === i) { bg = '#7c5cfc18'; border = '#7c5cfc'; col = '#7c5cfc' }
            return (
              <button key={i} onClick={() => !confirmed && setSelected(i)} style={{
                background: bg, border: `1px solid ${border}`, borderRadius: 10,
                padding: '13px 16px', cursor: confirmed ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.12s',
              }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: col, width: 24, height: 24, borderRadius: 6, background: `${border}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{OPT_LABELS[i]}</span>
                <span style={{ fontFamily: 'Outfit', fontSize: 14, color: col, textAlign: 'left' }}>{opt}</span>
                {confirmed && i === q.answer && <span style={{ marginLeft: 'auto', color: '#22d3a0' }}>✓</span>}
                {confirmed && i === selected && i !== q.answer && <span style={{ marginLeft: 'auto', color: '#f43f5e' }}>✗</span>}
              </button>
            )
          })}
        </div>

        {confirmed && q.explanation && (
          <div style={{ background: '#7c5cfc0a', border: '1px solid #7c5cfc20', borderRadius: 10, padding: '12px 14px', marginBottom: 16 }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#7c5cfc', letterSpacing: 1, marginBottom: 4 }}>EXPLANATION</div>
            <div style={{ fontFamily: 'Outfit', fontSize: 13, color: '#c8cad8', lineHeight: 1.5 }}>{q.explanation}</div>
          </div>
        )}

        {!confirmed ? (
          <button onClick={confirm} disabled={selected === null} style={{
            width: '100%', background: selected !== null ? '#f43f5e' : '#16181f',
            border: `1px solid ${selected !== null ? '#f43f5e' : '#1e2030'}`,
            borderRadius: 10, padding: '12px', color: selected !== null ? '#fff' : '#3a3e55',
            fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: selected !== null ? 'pointer' : 'default',
          }}>Confirm Answer</button>
        ) : (
          <button onClick={next} style={{ width: '100%', background: '#22d3a0', border: 'none', borderRadius: 10, padding: '12px', color: '#0a0b0f', fontFamily: 'Outfit', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            {current + 1 < questions.length ? 'Next Question →' : 'See Results'}
          </button>
        )}
      </div>
    </div>
  )
}
