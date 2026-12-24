import { tally } from '../lib/tracks.js'

/** Deep vs Poser counts with a crossfader-style bar. */
export default function Tally({ entries, examples }) {
  const { deep, poser, total, pct } = tally(entries)
  const empty = total === 0
  const aria = empty ? 'No verdicts yet' : `${pct}% deep, ${deep} deep and ${poser} is jy 'n poes`

  return (
    <section className="tally" aria-label="Tally">
      <div className="counts">
        <div className="count deep">
          <b>{deep}</b>
          <span>Deep</span>
        </div>
        <div className="pct">
          {empty ? (
            'No verdicts yet'
          ) : (
            <>
              <strong>{pct}% deep</strong> {examples ? '(examples)' : `of ${total}`}
            </>
          )}
        </div>
        <div className="count poser">
          <span>{"Is jy 'n poes"}</span>
          <b>{poser}</b>
        </div>
      </div>
      <div className={'fader' + (empty ? ' empty' : '')} role="img" aria-label={aria}>
        <div className="fill" style={{ width: empty ? 0 : `${pct}%` }} />
        <div className="cap" style={{ left: empty ? '50%' : `${pct}%` }} />
      </div>
      <div className="scale">
        <span>ALL DEEP</span>
        <span>50 / 50</span>
        <span>{"ALL IS JY 'N POES"}</span>
      </div>
    </section>
  )
}
