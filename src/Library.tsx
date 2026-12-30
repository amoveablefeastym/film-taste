import { useEffect, useRef, useState } from 'react'
import { films } from './films'
import { loadHistory } from './filmHistory'
import type { Mark } from './filmHistory'
import { loadProfile, saveProfile } from './profileData'
import type { ProfileData, TopFilm } from './profileData'
import Thumbnail from './Thumbnail'

const markLabels: Record<Mark, string> = { want: 'Want to watch', skip: 'Skipped', seen: 'Seen' }
const textAction = 'inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 hover:text-amber'
const primaryAction = 'inline-flex min-h-11 cursor-pointer items-center justify-center bg-amber px-3 py-2 text-center text-sm font-semibold text-page enabled:hover:bg-[#8f1606] disabled:cursor-default disabled:bg-[#e5ddd5] disabled:text-secondary'
const secondaryAction = 'inline-flex min-h-11 cursor-pointer items-center justify-center border border-[#a8968c] px-3 py-2 text-center text-sm font-semibold text-paper enabled:hover:text-amber disabled:cursor-default disabled:text-secondary'

function Perforations() {
  return (
    <div aria-hidden="true" className="flex h-4 items-center justify-around">
      {[0, 1, 2, 3].map((i) => <span key={i} className="h-[6px] w-2 rounded-[2px] border border-[#403029] bg-[#291d19]" />)}
    </div>
  )
}

function savedView(): Mark | null {
  try { return sessionStorage.getItem('film-strip.view') as Mark | null } catch { return null }
}

export default function Library({ startSelecting = false }: { startSelecting?: boolean }) {
  const [history] = useState(loadHistory)
  const [profile, setProfile] = useState(loadProfile)
  const [view, setView] = useState<Mark>(() => savedView() ?? (history.some((e) => e.mark === 'seen') || !history.some((e) => e.mark === 'want') ? 'seen' : 'want'))
  const [selected, setSelected] = useState<number[]>([])
  // Choosing several films at once: for a new playlist, or for the top four (from the profile).
  const [selecting, setSelecting] = useState<'playlist' | 'top' | null>(() => startSelecting && history.length > 0 ? 'top' : null)
  const [message, setMessage] = useState('')
  const [mode, setMode] = useState<'playlist' | 'replace' | null>(null)
  const [name, setName] = useState('')
  const [replaced, setReplaced] = useState<number[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const additions = selected.filter((id) => !profile.top.some(({ film }) => film === id))
  const replacementsNeeded = Math.max(0, profile.top.length + additions.length - 4)
  const idsFor = (mark: Mark) => history.flatMap((entry, id) => entry.mark === mark ? [id] : [])
  const ids = idsFor(view)

  useEffect(() => {
    try { sessionStorage.setItem('film-strip.view', view) } catch { /* storage may be unavailable */ }
  }, [view])

  useEffect(() => {
    if (mode && !dialog.current?.open) dialog.current?.showModal()
  }, [mode])

  function choose(id: number) {
    setMessage('')
    if (selecting) {
      setSelected((list) => list.includes(id) ? list.filter((value) => value !== id) : [...list, id])
    } else {
      window.location.hash = `#/film/${id}`
    }
  }

  function updateProfile(next: ProfileData) {
    saveProfile(next)
    setProfile(next)
  }

  function stopSelecting() {
    setSelected([])
    setSelecting(null)
  }

  function finish(nextProfile: ProfileData, confirmation: string) {
    updateProfile(nextProfile)
    dialog.current?.close()
    setMode(null)
    stopSelecting()
    setMessage(confirmation)
  }

  function openTopFilms() {
    if (additions.length === 0) {
      setMessage('The selected films are already in your top films.')
      return
    }
    if (selected.length > 4) {
      setMessage('Choose no more than four films for your top films.')
      return
    }
    if (replacementsNeeded) {
      setReplaced([])
      setMode('replace')
    } else {
      addTopFilms([])
    }
  }

  function addTopFilms(remove: number[]) {
    if (!additions.length || remove.length !== replacementsNeeded || selected.length > 4) return
    const incoming: TopFilm[] = additions.map((id) => ({ film: id, note: history[id].note }))
    const top = profile.top.map((item) => remove.includes(item.film) ? incoming.shift()! : item)
    finish({ ...profile, top: [...top, ...incoming] }, 'Top films updated.')
  }

  function createPlaylist(label: string, list: number[]) {
    return { ...profile, playlists: [...profile.playlists, { id: `playlist-${Date.now()}-${profile.playlists.length}`, name: label, films: list }] }
  }

  return (
    <main className="mx-auto flex min-h-[var(--screen-height)] w-full max-w-[560px] flex-col bg-page text-paper">
      <header className="px-6 pt-6 pb-4">
        <h1 className="font-title text-[clamp(48px,15vw,72px)] leading-[.93] font-bold tracking-[-.06em]">{view === 'skip' ? 'Skipped' : 'Your films'}</h1>
        {view === 'skip' ? (
          <button type="button" onClick={() => setView('seen')} className={`${textAction} mt-2 cursor-pointer text-amber`}>← Back to your films</button>
        ) : history.length > 0 && (
          <div role="group" aria-label="Show" className="mt-4 flex gap-6 border-b border-[#cbbdb5]">
            {(['seen', 'want'] as const).map((tab) => (
              <button key={tab} type="button" aria-pressed={view === tab} onClick={() => setView(tab)} className="-mb-px min-h-11 cursor-pointer border-b-2 border-transparent text-base font-semibold text-secondary aria-pressed:border-amber aria-pressed:text-paper">
                {tab === 'seen' ? 'Seen' : 'Want to'} <span className="font-normal text-secondary">{idsFor(tab).length}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {history.length > 0 ? (
        <div className="px-6 pb-6">
          {view !== 'skip' && !selecting && (
            <button type="button" onClick={() => { setMessage(''); setSelecting('playlist') }} className="mb-4 block w-full cursor-pointer bg-stock px-3 text-center">
              <Perforations />
              <span className="my-1 block border border-dashed border-[#bfb0aa]/50 py-2 font-hand text-[30px] leading-none text-amber">+ make a playlist</span>
              <Perforations />
            </button>
          )}
          {selecting && <p className="mb-4 text-sm font-medium">{selecting === 'playlist' ? 'Tap the films for your playlist.' : 'Tap up to four films for your top films.'}</p>}

          {ids.length > 0 ? (
            <ul aria-label="Marked films" className="grid grid-cols-3 gap-x-2 gap-y-1 bg-stock px-2 py-1">
              {ids.map((id) => {
                const entry = history[id]
                const film = films[id]
                const picked = selected.includes(id)
                return (
                  <li key={id} className="min-w-0">
                    <Perforations />
                    <button
                      type="button"
                      onClick={() => choose(id)}
                      aria-label={`${film.title}, ${markLabels[entry.mark]}${entry.stars ? `, ${entry.stars} out of 5 stars` : ''}`}
                      aria-pressed={selecting ? picked : undefined}
                      className="block w-full cursor-pointer text-center focus-visible:z-10 focus-visible:outline-amber"
                    >
                      <span className={`relative block ${picked ? 'ring-2 ring-amber' : ''}`}>
                        <Thumbnail film={film} decorative />
                        {picked && <span aria-hidden="true" className="absolute top-1 right-1 grid size-6 place-items-center bg-[#f6b23a] text-sm leading-none font-semibold text-[#060404]">{selected.indexOf(id) + 1}</span>}
                      </span>
                      <span aria-hidden="true" className="flex h-7 items-center justify-center">
                        {entry.mark === 'seen' && entry.stars ? <span className="text-sm tracking-[.08em] text-amber">{'★'.repeat(entry.stars)}</span>
                          : <span className="font-hand text-[23px] leading-none text-amber">{entry.mark === 'seen' ? 'rate?' : entry.mark === 'want' ? 'seen it?' : 'add?'}</span>}
                      </span>
                    </button>
                    <Perforations />
                  </li>
                )
              })}
            </ul>
          ) : <p className="border-y border-[#cbbdb5] py-6 text-sm text-secondary">{view === 'seen' ? 'Nothing marked seen yet.' : view === 'want' ? 'Nothing on your want to watch list yet.' : 'Nothing skipped.'}</p>}

          {view !== 'skip' && !selecting && idsFor('skip').length > 0 && (
            <button type="button" onClick={() => setView('skip')} className={`${textAction} mt-4 cursor-pointer text-secondary`}>{idsFor('skip').length} skipped</button>
          )}
        </div>
      ) : (
        <section className="mx-6 border-y border-[#cbbdb5] py-7" aria-labelledby="empty-library">
          <h2 id="empty-library" className="font-title text-[30px] leading-tight">No films marked yet.</h2>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-secondary">Films you mark Seen it, Want to, or Skip on the Swipe page will show up here.</p>
          <a href="#/" className={`${textAction} mt-3 text-amber`}>Start swiping</a>
        </section>
      )}

      <div className="sticky bottom-[var(--app-nav)] z-20 mt-auto bg-page" hidden={!selecting && !message}>
        <div className="border-t border-[#cbbdb5] px-6 py-3">
          {selecting && (
            <div className="flex items-center gap-3">
              <button type="button" className={secondaryAction} onClick={() => { stopSelecting(); setMessage('') }}>Cancel</button>
              <button type="button" className={`${primaryAction} flex-1`} disabled={!selected.length} onClick={() => { if (selecting === 'top') openTopFilms(); else { setName(''); setMode('playlist') } }}>
                {selecting === 'top' ? 'Add to top films' : selected.length ? `Name playlist (${selected.length})` : 'Name playlist'}
              </button>
            </div>
          )}
          <p role="status" className={message ? 'text-sm text-amber' : 'sr-only'}>{message}</p>
          {message && !selecting && <a href="#/profile" className={textAction}>View on profile</a>}
        </div>
      </div>

      <dialog ref={dialog} onClose={() => setMode(null)} aria-labelledby="library-dialog-title" className="fixed inset-0 m-auto max-h-[calc(100svh-32px)] w-[calc(100%-40px)] max-w-[400px] overflow-y-auto border border-[#a8968c] bg-page p-5 text-paper backdrop:bg-black/75">
        {mode === 'playlist' && (
          <form onSubmit={(event) => {
            event.preventDefault()
            const label = name.trim()
            if (!label || !selected.length) return
            finish(createPlaylist(label, selected), `“${label}” added to your profile.`)
          }}>
            <h2 id="library-dialog-title" className="font-title text-[32px] leading-tight">Make a playlist</h2>
            <label className="mt-4 block text-sm font-medium" htmlFor="playlist-name">Playlist name</label>
            <input autoFocus autoComplete="off" id="playlist-name" value={name} required maxLength={48} onChange={(event) => setName(event.target.value)} className="mt-1 h-11 w-full border border-[#a8968c] px-3 text-base text-paper" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={secondaryAction} onClick={() => dialog.current?.close()}>Cancel</button>
              <button type="submit" className={primaryAction} disabled={!name.trim()}>Save playlist</button>
            </div>
          </form>
        )}
        {mode === 'replace' && (
          <form onSubmit={(event) => { event.preventDefault(); addTopFilms(replaced) }}>
            <h2 id="library-dialog-title" className="font-title text-[32px] leading-tight">Which films should we replace?</h2>
            <p className="mt-2 text-sm text-secondary">Your top films hold four titles. Choose {replacementsNeeded} to replace.</p>
            <fieldset className="mt-3 grid">
              <legend className="sr-only">Current top films to replace</legend>
              {profile.top.map(({ film }) => {
                const keep = selected.includes(film)
                const checked = replaced.includes(film)
                return (
                  <label key={film} className="flex min-h-11 items-center gap-3 border-b border-[#cbbdb5] text-sm">
                    <input type="checkbox" className="size-4 shrink-0 accent-amber" checked={checked} disabled={keep || (!checked && replaced.length >= replacementsNeeded)} onChange={() => setReplaced((ids) => checked ? ids.filter((id) => id !== film) : [...ids, film])} />
                    <span>{films[film].title}{keep && <span className="text-secondary"> · Keep</span>}</span>
                  </label>
                )
              })}
            </fieldset>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={secondaryAction} onClick={() => dialog.current?.close()}>Cancel</button>
              <button type="submit" className={primaryAction} disabled={replaced.length !== replacementsNeeded}>Update top films</button>
            </div>
          </form>
        )}
      </dialog>
    </main>
  )
}
