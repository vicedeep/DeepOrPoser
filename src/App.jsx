import { useEffect, useRef, useState } from 'react'
import Deck from './components/Deck.jsx'
import Tally from './components/Tally.jsx'
import Crate from './components/Crate.jsx'
import { applyRating, clean, exampleEntries, findMatch } from './lib/tracks.js'

export default function App() {
  // All state is in memory (useState). No database, no backend, no localStorage.
  const [board, setBoard] = useState(() => ({ entries: exampleEntries(), examples: true }))
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [error, setError] = useState(null)
  const [hint, setHint] = useState(null)
  const [flashId, setFlashId] = useState(null)
  const [undoSnapshot, setUndoSnapshot] = useState(null)
  const [toast, setToast] = useState(null) // { message, canUndo }
  const titleRef = useRef(null)

  const { entries, examples } = board
  const match = !examples && clean(title) && clean(artist) ? findMatch(entries, title, artist) : null

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(t)
  }, [toast])

  const showToast = (message, canUndo = true) => setToast({ message, canUndo })

  const commit = (next, message) => {
    setUndoSnapshot(board)
    setBoard(next)
    showToast(message)
  }

  const rate = (verdict) => {
    const t = clean(title)
    const a = clean(artist)
    if (!t || !a) {
      setHint(null)
      setError({
        title: !t,
        artist: !a,
        message: !t && !a ? 'Add a track title and artist first.' : !t ? 'Add the track title first.' : 'Add the artist first.',
      })
      if (!t) titleRef.current?.focus()
      else document.getElementById('artist')?.focus()
      return
    }
    if (!verdict) return
    const base = examples ? [] : entries
    const result = applyRating(base, t, a, verdict)
    commit({ entries: result.entries, examples: false }, result.message)
    setFlashId(result.id)
    setTitle('')
    setArtist('')
    setError(null)
    setHint(null)
    titleRef.current?.focus()
  }

  const remove = (id) => {
    const e = entries.find((x) => x.id === id)
    if (!e) return
    commit({ ...board, entries: entries.filter((x) => x.id !== id) }, examples ? 'Example removed' : `Removed "${e.title}"`)
  }

  const clearAll = () => {
    const n = entries.length
    commit({ entries: [], examples: false }, `Cleared ${n} track${n === 1 ? '' : 's'}`)
  }

  const undo = () => {
    if (!undoSnapshot) return
    setBoard(undoSnapshot)
    setUndoSnapshot(null)
    setToast(null)
    titleRef.current?.focus()
  }

  // Global shortcuts: Ctrl/Cmd + D = Deep, Ctrl/Cmd + P = Poser, Ctrl/Cmd + Z = undo (outside inputs).
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return
      const k = e.key.toLowerCase()
      const inInput = document.activeElement?.tagName === 'INPUT'
      if (k === 'd') {
        e.preventDefault()
        rate('deep')
      } else if (k === 'p') {
        e.preventDefault()
        rate('poser')
      } else if (k === 'z' && undoSnapshot && !inInput) {
        e.preventDefault()
        undo()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const editField = (setter) => (v) => {
    setter(v)
    setError(null)
    setHint(null)
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>
            <span className="d">Deep</span>
            <span className="or">or</span>
            <span className="p">{"Is jy 'n poes"}</span>
          </h1>
          <p className="sub">Rate the tracks your listeners drop in Discord. Genuinely deep, or just posing?</p>
        </div>
        <span className="session">Session · in memory</span>
      </header>

      <Deck
        title={title}
        artist={artist}
        onTitle={editField(setTitle)}
        onArtist={editField(setArtist)}
        onRate={rate}
        match={match}
        error={error}
        hint={hint}
        onHint={setHint}
        titleRef={titleRef}
      />

      <Tally entries={entries} examples={examples} />

      <Crate
        entries={entries}
        examples={examples}
        flashId={flashId}
        onRemove={remove}
        onClear={clearAll}
        onToast={showToast}
      />

      {toast && (
        <div className="toast" role="status">
          <span>{toast.message}</span>
          {toast.canUndo && undoSnapshot && (
            <button type="button" onClick={undo}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
