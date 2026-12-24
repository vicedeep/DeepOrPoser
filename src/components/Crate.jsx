import { useRef, useState } from 'react'
import { discordSummary, fmtTime, label } from '../lib/tracks.js'

/** The rated-tracks list (newest first) with copy and clear tools. */
export default function Crate({ entries, examples, flashId, onRemove, onClear, onToast }) {
  const [fallbackText, setFallbackText] = useState(null)
  const fallbackRef = useRef(null)

  const copy = () => {
    const text = discordSummary(entries)
    const fallback = () => {
      setFallbackText(text)
      requestAnimationFrame(() => {
        fallbackRef.current?.focus()
        fallbackRef.current?.select()
      })
    }
    setFallbackText(null)
    try {
      if (!navigator.clipboard?.writeText) return fallback()
      navigator.clipboard.writeText(text).then(() => onToast('Copied. Paste it into Discord.', false), fallback)
    } catch {
      fallback()
    }
  }

  return (
    <section className="crate">
      <div className="crate-head">
        <h2>
          The crate {entries.length > 0 && <span className="crate-count">· {entries.length}</span>}
        </h2>
        <div className="tools">
          <button type="button" className="btn" onClick={copy} disabled={examples || entries.length === 0}>
            Copy for Discord
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setFallbackText(null)
              onClear()
            }}
            disabled={entries.length === 0}
          >
            Clear all
          </button>
        </div>
      </div>

      {examples && entries.length > 0 && (
        <p className="example-note">
          A list of Pioneers and Posers.
        </p>
      )}

      {fallbackText !== null && (
        <div className="copy-fallback">
          <label htmlFor="copy-text">Copying was blocked here. The text is selected below, so press Ctrl + C.</label>
          <textarea id="copy-text" ref={fallbackRef} readOnly value={fallbackText} />
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Track</th>
              <th>Artist</th>
              <th>Verdict</th>
              <th className="h-time">Time</th>
              <th>
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              // key includes the timestamp so a re-rated row remounts and replays the flash
              <tr
                key={`${e.id}-${e.at.getTime()}`}
                className={[examples && 'example', e.id === flashId && 'flash'].filter(Boolean).join(' ')}
              >
                <td className="title">{e.title}</td>
                <td className="artist">{e.artist}</td>
                <td>
                  <span className={`chip ${e.verdict}`}>{label(e.verdict)}</span>
                </td>
                <td className="time">{fmtTime(e.at)}</td>
                <td className="act">
                  <button
                    type="button"
                    className="xbtn"
                    aria-label={`Remove ${e.title} by ${e.artist}`}
                    onClick={() => onRemove(e.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 && (
          <div className="empty-state">
            <strong>The crate is empty</strong>
            Rate a track above and it lands here, newest first.
          </div>
        )}
      </div>
      <p className="foot">Nothing is saved anywhere. The tally lives in this tab and resets when you reload.</p>
    </section>
  )
}
