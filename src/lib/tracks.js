// Pure helpers for track entries. All state lives in React memory; nothing is persisted.

export const clean = (s) => s.replace(/\s+/g, ' ').trim()

/** Case-insensitive identity for a track: same title + artist means the same track. */
export const keyOf = (title, artist) =>
  clean(title).toLowerCase() + '\u0000' + clean(artist).toLowerCase()

export const label = (verdict) => (verdict === 'deep' ? 'Deep' : "Is jy 'n poes")

export const fmtTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export const findMatch = (entries, title, artist) => {
  const k = keyOf(title, artist)
  return entries.find((e) => keyOf(e.title, e.artist) === k)
}

let nextId = 1
export const newId = () => nextId++

const minsAgo = (m) => new Date(Date.now() - m * 60000)

/** Example rows shown on first load so the page isn't empty. Cleared on the first real rating. */
export const exampleEntries = () => [
  { id: newId(), title: 'Trying', artist: 'Vincent', verdict: 'poser', at: minsAgo(4) },
  { id: newId(), title: 'Sad Boy Sunset (Lo-Fi Mix)', artist: 'Vapr Kid', verdict: 'poser', at: minsAgo(9) },
  { id: newId(), title: 'Kalimba Tides', artist: 'Nomsa Reed', verdict: 'deep', at: minsAgo(15) },
]

/**
 * Rate a track. Returns the new entries list plus a message describing what happened.
 * An existing case-insensitive title+artist match is updated and moved to the top, not duplicated.
 */
export function applyRating(entries, title, artist, verdict) {
  const t = clean(title)
  const a = clean(artist)
  const existing = findMatch(entries, t, a)
  if (existing) {
    const updated = { ...existing, verdict, at: new Date() }
    const message =
      existing.verdict === verdict
        ? `"${existing.title}" re-rated ${label(verdict)}`
        : `"${existing.title}" changed from ${label(existing.verdict)} to ${label(verdict)}`
    return { entries: [updated, ...entries.filter((e) => e.id !== existing.id)], id: updated.id, message }
  }
  const id = newId()
  return {
    entries: [{ id, title: t, artist: a, verdict, at: new Date() }, ...entries],
    id,
    message: `"${t}" rated ${label(verdict)}`,
  }
}

export function tally(entries) {
  const deep = entries.filter((e) => e.verdict === 'deep').length
  const poser = entries.length - deep
  const pct = entries.length ? Math.round((deep / entries.length) * 100) : null
  return { deep, poser, total: entries.length, pct }
}

/** Plain-text summary for pasting into Discord (uses Discord's **bold** markdown). */
export function discordSummary(entries) {
  const { deep, poser, total, pct } = tally(entries)
  const line = (e) => `- ${e.title} — ${e.artist}`
  const out = [
    `**Deep or Is jy 'n poes** · ${total} track${total === 1 ? '' : 's'} rated`,
    `Deep ${deep} · Is jy 'n poes ${poser} · ${pct ?? 0}% deep`,
    '',
  ]
  const deepList = entries.filter((e) => e.verdict === 'deep')
  const poserList = entries.filter((e) => e.verdict === 'poser')
  if (deepList.length) out.push('**DEEP**', ...deepList.map(line), '')
  if (poserList.length) out.push("**IS JY 'N POES** (posing to be deep)", ...poserList.map(line))
  return out.join('\n').trim()
}
