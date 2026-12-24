import { useRef } from 'react'
import { clean, fmtTime, label } from '../lib/tracks.js'

const DEFAULT_HINT = 'Enter a title and artist, then pick a verdict. Enter moves you along.'

/** Inputs + the two big verdict pads. */
export default function Deck({ title, artist, onTitle, onArtist, onRate, match, error, titleRef, hint, onHint }) {
  const artistRef = useRef(null)
  const deepRef = useRef(null)

  const status = error
    ? { text: error.message, err: true }
    : hint
      ? { text: hint }
      : match
        ? {
            node: (
              <>
                Already rated <strong>{label(match.verdict)}</strong> at {fmtTime(match.at)}. A new verdict will
                replace it.
              </>
            ),
          }
        : { text: DEFAULT_HINT }

  const onTitleKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      artistRef.current.focus()
    }
  }
  const onArtistKey = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (!clean(title) || !clean(artist)) {
      onRate(null) // triggers validation messaging without rating
      return
    }
    deepRef.current.focus()
    onHint("Pick a verdict: Enter for Deep, or Tab then Enter for Is jy 'n poes.")
  }

  return (
    <form className="deck" autoComplete="off" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="fields">
        <div className="field">
          <label htmlFor="title">Track title</label>
          <input
            ref={titleRef}
            type="text"
            id="title"
            placeholder="e.g. Midnight Hymn (Extended Dub)"
            enterKeyHint="next"
            value={title}
            aria-invalid={error?.title ? 'true' : undefined}
            onChange={(e) => onTitle(e.target.value)}
            onKeyDown={onTitleKey}
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="artist">Artist</label>
          <input
            ref={artistRef}
            type="text"
            id="artist"
            placeholder="e.g. Saia Kendo"
            enterKeyHint="done"
            value={artist}
            aria-invalid={error?.artist ? 'true' : undefined}
            onChange={(e) => onArtist(e.target.value)}
            onKeyDown={onArtistKey}
          />
        </div>
      </div>
      <p className={'status' + (status.err ? ' err' : '')} aria-live="polite">
        {status.node ?? status.text}
      </p>
      <div className="pads">
        <button ref={deepRef} type="button" className="pad deep" onClick={() => onRate('deep')}>
          <span className="big">DEEP</span>
          <span className="small">the real thing</span>
          <span className="key">Ctrl + D</span>
        </button>
        <button type="button" className="pad poser" onClick={() => onRate('poser')}>
          <span className="big">{"IS JY 'N POES"}</span>
          <span className="small">posing to be deep</span>
          <span className="key">Ctrl + P</span>
        </button>
      </div>
    </form>
  )
}
