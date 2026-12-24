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

export default function Library({ startSelecting = false }: { startSelecting?: boolean }) {
  const [history] = useState(loadHistory)
  const [profile, setProfile] = useState(loadProfile)
  const [selected, setSelected] = useState<number[]>([])
  const [selecting, setSelecting] = useState(() => startSelecting && history.length > 0)
  const [active, setActive] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [mode, setMode] = useState<'playlist' | 'replace' | null>(null)
  const [name, setName] = useState('')
  const [replaced, setReplaced] = useState<number[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const selectionToggle = useRef<HTMLButtonElement>(null)
  const additions = selected.filter((id) => !profile.top.some(({ film }) => film === id))
  const replacementsNeeded = Math.max(0, profile.top.length + additions.length - 4)
  const rows = Math.ceil(history.length / 3)
  const details = active === null ? null : { film: films[active], entry: history[active] }

  useEffect(() => {
    if (mode && !dialog.current?.open) dialog.current?.showModal()
  }, [mode])

  function toggleSelection() {
    setSelecting(!selecting)
    setSelected([])
    setActive(null)
    setMessage('')
  }

  function choose(id: number) {
    setMessage('')
    if (selecting) {
      setSelected((ids) => ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id])
    } else {
      setActive((current) => current === id ? null : id)
    }
  }

  function finish(nextProfile: ProfileData, confirmation: string) {
    saveProfile(nextProfile)
    setProfile(nextProfile)
    dialog.current?.close()
    setMode(null)
    setSelected([])
    setSelecting(false)
    setMessage(confirmation)
    selectionToggle.current?.focus({ preventScroll: true })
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

  return (
    <main className="mx-auto flex min-h-[var(--screen-height)] w-full max-w-[560px] flex-col bg-page text-paper">
      <header className="px-6 pt-4 pb-6">
        <div className="flex min-h-11 items-center justify-between gap-2 border-b border-[#cbbdb5]">
          <p className="text-sm font-semibold tracking-[.1em] text-amber uppercase">Swipe history</p>
          {history.length > 0 && <button ref={selectionToggle} type="button" aria-pressed={selecting} onClick={toggleSelection} className={`${textAction} cursor-pointer text-amber`}>{selecting ? 'Cancel selection' : 'Select'}</button>}
        </div>
        <h1 className="mt-4 font-title text-[clamp(48px,15vw,72px)] leading-[.93] font-bold tracking-[-.06em]">Your films</h1>
        {history.length > 0 && <p className="mt-2 text-sm text-secondary">{selecting ? 'Select films to make a playlist or update your top four.' : `${history.length} ${history.length === 1 ? 'film' : 'films'} marked · Tap a frame for details`}</p>}
      </header>

      {rows > 0 ? (
        <div className="grid gap-4 px-6 pb-8" aria-label="Marked films">
          {Array.from({ length: rows }, (_, row) => (
            <div key={row}>
              <div aria-hidden="true" className="mb-1 flex justify-between font-mono text-xs tracking-[.12em] text-[#635a55]">
                <span>ROLL {String(row + 1).padStart(2, '0')}</span><span>35 MM</span>
              </div>
              <ul className="grid grid-cols-3 gap-2 border-y border-[#3e2a21] bg-stock px-2">
                {[0, 1, 2].map((column) => {
                  const id = row * 3 + column
                  const entry = history[id]
                  const film = films[id]
                  const picked = selected.includes(id)
                  return (
                    <li key={id} className="min-w-0" aria-hidden={!entry || undefined}>
                      <Perforations />
                      {entry ? (
                        <button
                          type="button"
                          onClick={() => choose(id)}
                          aria-label={`${film.title}, ${markLabels[entry.mark]}${entry.stars ? `, ${entry.stars} out of 5 stars` : ''}`}
                          aria-pressed={selecting ? picked : undefined}
                          aria-expanded={!selecting ? active === id : undefined}
                          aria-controls="library-dock"
                          className={`relative block w-full cursor-pointer text-left focus-visible:z-10 focus-visible:outline-amber ${picked || (!selecting && active === id) ? 'ring-2 ring-amber' : ''}`}
                        >
                          {entry.mark === 'skip' ? (
                            <div className="grid aspect-[6/5] place-items-center bg-[#1a1210] px-1 text-center text-[#bfb0aa] text-sm text-secondary">Skipped</div>
                          ) : <Thumbnail film={film} decorative />}
                          {entry.mark === 'want' && <span aria-hidden="true" className="absolute right-1 bottom-1 grid size-6 place-items-center bg-stock text-base leading-none text-amber">♥</span>}
                          {entry.stars === 5 && <span aria-hidden="true" className="absolute top-1 left-1 bg-stock px-1.5 py-0.5 text-xs font-semibold text-amber">5/5</span>}
                          {picked && <span aria-hidden="true" className="absolute top-1 right-1 grid size-6 place-items-center bg-[#f6b23a] text-sm leading-none font-semibold text-[#060404]">{selected.indexOf(id) + 1}</span>}
                        </button>
                      ) : <div className="aspect-[6/5] border border-[#241916] bg-[#0d0808]" />}
                      <Perforations />
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <section className="mx-6 border-y border-[#cbbdb5] py-7" aria-labelledby="empty-library">
          <h2 id="empty-library" className="font-title text-[30px] leading-tight">No films marked yet.</h2>
          <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-secondary">Films you mark Seen it, Want to, or Skip on the Swipe page will show up here.</p>
          <a href="#/" className={`${textAction} mt-3 text-amber`}>Start swiping</a>
        </section>
      )}

      <div id="library-dock" className="sticky bottom-[var(--app-nav)] z-20 mt-auto bg-page" hidden={!selecting && !details && !message}>
        <div className="border-t border-[#cbbdb5] px-6 pt-4 pb-4">
          {selecting ? (
            <>
              <p aria-live="polite" className="text-sm text-secondary">{selected.length} selected</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className={primaryAction} type="button" disabled={!selected.length} onClick={() => { setName(''); setMode('playlist') }}>Make a playlist</button>
                <button className={secondaryAction} type="button" disabled={!selected.length} onClick={openTopFilms}>Add to top films</button>
              </div>
            </>
          ) : details && (
            <section aria-label="Film details" aria-live="polite">
              <p className="text-sm font-semibold text-amber">{markLabels[details.entry.mark]}</p>
              <h2 className="mt-1 font-title text-[30px] leading-[1.05] tracking-[-.04em]">{details.film.title}</h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-secondary">
                {details.film.year}
                {details.entry.stars ? (
                  <span aria-label={`${details.entry.stars} out of 5 stars`} role="img" className="tracking-[.12em] text-amber">{'★'.repeat(details.entry.stars)}{'☆'.repeat(5 - details.entry.stars)}</span>
                ) : 'Not rated'}
              </p>
              {details.entry.note && <p className="mt-2 font-hand text-[28px] leading-[.95] wrap-break-word text-paper">{details.entry.note}</p>}
            </section>
          )}
          <p role="status" className={message ? 'mt-2 text-sm text-amber' : 'sr-only'}>{message}</p>
          {message && !selecting && <a href="#/profile" className={textAction}>View profile</a>}
        </div>
      </div>

      <dialog ref={dialog} onClose={() => setMode(null)} aria-labelledby="library-dialog-title" className="fixed inset-0 m-auto max-h-[calc(100svh-32px)] w-[calc(100%-40px)] max-w-[400px] overflow-y-auto border border-[#a8968c] bg-page p-5 text-paper backdrop:bg-black/75">
        {mode === 'playlist' && (
          <form onSubmit={(event) => {
            event.preventDefault()
            const label = name.trim()
            if (!label || !selected.length) return
            finish({ ...profile, playlists: [...profile.playlists, { id: `playlist-${Date.now()}-${profile.playlists.length}`, name: label, films: selected }] }, `“${label}” added to your profile.`)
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
