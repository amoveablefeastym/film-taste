import { films } from './films'

export type Mark = 'want' | 'skip' | 'seen'
export type Entry = { mark: Mark; stars?: number; note?: string }
const storageKey = 'film-strip.history.v1'

export function loadHistory(): Entry[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(items)) return []
    const history: Entry[] = []
    for (const item of items.slice(0, films.length)) {
      if (!item || !['want', 'skip', 'seen'].includes(item.mark)) break
      const stars = Number.isInteger(item.stars) && item.stars >= 1 && item.stars <= 5 ? item.stars : undefined
      history.push({ mark: item.mark, stars, note: typeof item.note === 'string' ? item.note.slice(0, 42) : undefined })
    }
    return history
  } catch {
    return []
  }
}

export function saveHistory(history: Entry[]) {
  try { localStorage.setItem(storageKey, JSON.stringify(history)) } catch { /* storage may be unavailable */ }
}
