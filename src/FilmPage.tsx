import { useEffect, useState } from 'react'
import { films } from './films'
import { loadHistory, saveHistory } from './filmHistory'
import type { Entry, Mark } from './filmHistory'
import { loadProfile, saveProfile } from './profileData'
import type { ProfileData } from './profileData'
import { community } from './reviews'
import type { Review } from './reviews'
import Thumbnail from './Thumbnail'

const tabs = ['loved', 'newest', 'friends'] as const
const asset = (name: string) => `${import.meta.env.BASE_URL}marks/${name}.png`
const chip = 'min-h-11 cursor-pointer rounded-full border border-white/40 px-4 text-sm font-semibold aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-[#161314]'
const tilts = ['-rotate-[1.6deg] mr-6', 'rotate-[1.4deg] ml-7', '-rotate-[.7deg] mr-3', 'rotate-[2deg] ml-4']

function Sprockets() {
  return (
    <div aria-hidden="true" className="flex flex-col justify-around py-1">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className="mx-auto h-3 w-2 rounded-[2px] bg-[#f3ece8]" />)}
    </div>
  )
}

export default function FilmPage({ id }: { id: number }) {
  const film = films[id]
  const info = community[id]
  const [history, setHistory] = useState(loadHistory)
  const [profile, setProfile] = useState(loadProfile)
  const [tab, setTab] = useState<(typeof tabs)[number]>('loved')
  const [liked, setLiked] = useState<string[]>([])
  const [swapping, setSwapping] = useState(false)
  const [listing, setListing] = useState(false)
  const [newList, setNewList] = useState('')
  const entry: Entry | undefined = history[id]
  const inTop = profile.top.some((item) => item.film === id)

  // The page takes the colour of its film.
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--wash', film.wash)
    return () => { root.style.removeProperty('--wash') }
  }, [film])

  function save(next: Entry) {
    const items = [...history]
    items[id] = next
    saveHistory(items)
    setHistory(items)
  }

  function updateProfile(next: ProfileData) {
    saveProfile(next)
    setProfile(next)
  }

  function toggleTop() {
    if (inTop) updateProfile({ ...profile, top: profile.top.filter((item) => item.film !== id) })
    else if (profile.top.length >= 4) setSwapping(!swapping)
    else updateProfile({ ...profile, top: [...profile.top, { film: id, note: entry?.note }] })
  }

  const mark = (value: Mark) => save({ ...entry, mark: value })
  // Marks are stored in swipe order, so only marked films and the next one up can be changed here.
  const canMark = id <= history.length

  const own = entry?.mark === 'seen' && entry.stars ? entry.stars : 0
  const spread = info.spread.map((count, i) => count + (own === 5 - i ? 1 : 0))
  const total = spread.reduce((sum, count) => sum + count, 0)
  const average = spread.reduce((sum, count, i) => sum + count * (5 - i), 0) / total
  const common = 5 - spread.indexOf(Math.max(...spread))
  const reviews: Review[] = tab === 'newest' ? [...info.reviews].sort((a, b) => b.date.localeCompare(a.date))
    : tab === 'friends' ? info.reviews.filter((review) => review.friend)
      : [...info.reviews].sort((a, b) => b.likes - a.likes)

  return (
    <main className="mx-auto min-h-[var(--screen-height)] w-full max-w-[390px] overflow-x-clip pb-10 text-left">
      <div className="relative mx-2">
        <div className="grid grid-cols-[20px_minmax(0,1fr)_20px] bg-stock py-2">
          <Sprockets />
          <Thumbnail film={film} />
          <Sprockets />
        </div>
        <button type="button" aria-label="Back" onClick={() => window.history.length > 1 ? window.history.back() : (window.location.hash = '#/films')} className="absolute top-3 left-6 grid size-11 cursor-pointer place-items-center rounded-full bg-black/55 text-xl text-white">←</button>
      </div>

      <header className="relative -mt-7 px-5">
        <h1 className="font-title text-[52px] leading-[.92] font-bold tracking-[-.05em] [text-shadow:0_2px_14px_rgb(0_0_0/.7)]">{film.title}</h1>
        <p className="mt-2 text-sm text-secondary">{film.year} · directed by {film.director}</p>
        <p className="mt-2 font-title text-[17px] leading-snug italic">{info.story}</p>
      </header>

      <div className="mt-5 flex items-center justify-between gap-3 px-5">
        <div className="relative grid h-[92px] w-[132px] shrink-0 place-items-center">
          <svg aria-hidden="true" viewBox="0 0 132 92" className="absolute inset-0 text-amber" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M92 9C55 0 8 14 6 45s36 44 70 41 52-20 50-44S98 8 62 10" />
          </svg>
          <span className="font-hand text-[58px] leading-none" aria-label={`Average ${average.toFixed(1)} out of 5`}>{average.toFixed(1)}</span>
        </div>
        <p className="text-right font-hand text-[24px] leading-[.95]">{total.toLocaleString('en-US')} people rated it<br />most gave it <span className="text-amber">{'★'.repeat(common)}</span></p>
      </div>

      <section aria-label="Your take" className="mt-5 px-5">
        {entry?.mark === 'seen' ? (
          <>
            <div className="flex items-center justify-between">
              <p className="font-hand text-[30px] leading-none text-amber">you saw it</p>
              <div role="group" aria-label="Your rating" className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} aria-pressed={entry.stars === star} onClick={() => save({ ...entry, stars: entry.stars === star ? undefined : star })} className="grid size-10 cursor-pointer place-items-center">
                    <img src={asset('star')} alt="" draggable={false} className={`size-8 object-contain ${star <= (entry.stars ?? 0) ? '' : 'star-off opacity-35'}`} />
                  </button>
                ))}
              </div>
            </div>
            <input aria-label="Your note" value={entry.note ?? ''} maxLength={42} placeholder="write a little note…" onChange={(event) => save({ ...entry, note: event.target.value })} className="mt-1 h-11 w-full border-b border-white/35 font-hand text-[28px] placeholder:text-secondary" />
          </>
        ) : canMark ? (
          <div className="flex justify-center gap-14">
            {([['want', 'heart', 'Want to'], ['seen', 'tick', 'Seen it']] as const).map(([value, image, label]) => (
              <button key={value} type="button" aria-pressed={entry?.mark === value} onClick={() => mark(value)} className="flex min-h-[72px] cursor-pointer flex-col items-center text-sm font-semibold aria-pressed:text-amber">
                <img src={asset(image)} alt="" draggable={false} className={`size-12 object-contain ${entry?.mark === value ? '' : '[filter:brightness(0)_invert(1)]'}`} />
                {label}
              </button>
            ))}
          </div>
        ) : <a href="#/" className="block text-center font-hand text-[30px] text-amber">swipe to mark this one →</a>}

        <div className="mt-4 flex justify-center gap-3">
          {entry?.mark === 'seen' && <button type="button" aria-pressed={inTop} onClick={toggleTop} className={chip}>{inTop ? '✓ In your top 4' : '+ Top 4'}</button>}
          <button type="button" aria-expanded={listing} onClick={() => setListing(!listing)} className={chip}>+ Playlist</button>
        </div>

        {swapping && !inTop && (
          <div className="mt-3 text-center">
            <p className="text-sm text-secondary">Your top four is full. Which one should it replace?</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {profile.top.map((item) => <button key={item.film} type="button" className={chip} onClick={() => { updateProfile({ ...profile, top: profile.top.map((other) => other.film === item.film ? { film: id, note: entry?.note } : other) }); setSwapping(false) }}>{films[item.film].title}</button>)}
            </div>
          </div>
        )}

        {listing && (
          <div className="mt-3">
            <div className="flex flex-wrap justify-center gap-2">
              {profile.playlists.map((list) => {
                const on = list.films.includes(id)
                return <button key={list.id} type="button" aria-pressed={on} onClick={() => updateProfile({ ...profile, playlists: profile.playlists.map((other) => other.id !== list.id ? other : { ...other, films: on ? other.films.filter((f) => f !== id) : [...other.films, id] }) })} className={chip}>{on ? '✓ ' : '+ '}{list.name}</button>
              })}
            </div>
            <form className="mt-2 flex gap-2" onSubmit={(event) => {
              event.preventDefault()
              if (!newList.trim()) return
              updateProfile({ ...profile, playlists: [...profile.playlists, { id: `playlist-${Date.now()}`, name: newList.trim(), films: [id] }] })
              setNewList('')
            }}>
              <input aria-label="New playlist name" value={newList} maxLength={48} autoComplete="off" onChange={(event) => setNewList(event.target.value)} placeholder="New playlist…" className="h-11 min-w-0 flex-1 border-b border-white/35 text-sm placeholder:text-secondary" />
              <button type="submit" disabled={!newList.trim()} className={`${chip} disabled:opacity-40`}>Create</button>
            </form>
          </div>
        )}
      </section>

      <section aria-labelledby="others" className="mt-10 px-5">
        <h2 id="others" className="font-hand text-[40px] leading-none">what others said</h2>
        <div role="group" aria-label="Sort notes" className="mt-1 flex gap-5">
          {tabs.map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className="min-h-11 cursor-pointer text-sm font-semibold text-secondary aria-pressed:text-amber aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-8">{name}</button>)}
        </div>
        <ul className="mt-4 grid gap-7">
          {reviews.map((review, i) => {
            const on = liked.includes(review.name)
            return (
              <li key={review.name} className={`relative bg-[#f6f1e7] px-4 pt-5 pb-2 text-[#161314] shadow-[0_8px_18px_rgb(0_0_0/.35)] ${tilts[i % tilts.length]}`}>
                <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 bg-[#e9dcb6]/85" />
                <p className="font-hand text-[28px] leading-[.95]">{review.text}</p>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <span className="font-semibold">{review.name}{review.friend && <span className="font-normal text-[#8a1405]"> · friend</span>}</span>
                  <span role="img" aria-label={`${review.stars} out of 5 stars`} className="text-[#b01c0a]">{'★'.repeat(review.stars)}</span>
                  <button type="button" aria-pressed={on} aria-label={`Like ${review.name}'s note`} onClick={() => setLiked((names) => on ? names.filter((n) => n !== review.name) : [...names, review.name])} className="ml-auto min-h-11 cursor-pointer aria-pressed:text-[#b01c0a]">{on ? '♥' : '♡'} {review.likes + (on ? 1 : 0)}</button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
