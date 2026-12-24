import { films } from './films'

export type TopFilm = { film: number; note?: string }
export type Playlist = { id: string; name: string; films: number[] }
export type ProfileData = { top: TopFilm[]; playlists: Playlist[] }
const key = 'film-strip.profile.v1'
const defaults: ProfileData = {
  top: [
    { film: 0, note: 'That last light in the window.' },
    { film: 1, note: "I could hear the sea for days." },
    { film: 3, note: 'The quiet bits are my favorite.' },
    { film: 6, note: 'For the next train home.' },
  ],
  playlists: [
    { id: 'midnight', name: 'After midnight', films: [0, 3, 6, 7, 2] },
    { id: 'far-away', name: 'Somewhere far away', films: [1, 2, 5, 7] },
  ],
}

function isFilm(id: unknown): id is number {
  return typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < films.length
}

export function loadProfile(): ProfileData {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<ProfileData> | null
    if (!Array.isArray(saved?.top) || !Array.isArray(saved?.playlists)) return defaults
    return {
      top: saved.top.filter((item) => item && isFilm(item.film)).slice(0, 4).map((item) => ({
        film: item.film, note: typeof item.note === 'string' ? item.note.slice(0, 42) : undefined,
      })),
      playlists: saved.playlists
        .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && Array.isArray(item.films))
        .map((item) => ({ id: item.id, name: item.name.slice(0, 48), films: item.films.filter(isFilm) })),
    }
  } catch {
    return defaults
  }
}

export function saveProfile(profile: ProfileData) {
  try { localStorage.setItem(key, JSON.stringify(profile)) } catch { /* storage may be unavailable */ }
}
