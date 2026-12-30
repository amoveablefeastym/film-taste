import { useEffect, useState } from 'react'
import { films } from './films'
import { loadHistory, saveHistory } from './filmHistory'
import type { Entry, Mark } from './filmHistory'
import { community } from './reviews'
import type { Review } from './reviews'
import Thumbnail from './Thumbnail'

const tabs = ['Popular', 'Latest', 'Friends'] as const
const whiteButton = 'min-h-12 flex-1 cursor-pointer rounded-lg bg-white text-base font-semibold text-[#161314]'
const panel = 'rounded-xl bg-black/25 p-4'

function Stars({ value, className = '' }: { value: number; className?: string }) {
  const full = Math.round(value)
  return <span role="img" aria-label={`${value} out of 5 stars`} className={`tracking-[.08em] text-[#f6b23a] ${className}`}>{'★'.repeat(full)}<span className="text-white/30">{'★'.repeat(5 - full)}</span></span>
}

export default function FilmPage({ id }: { id: number }) {
  const film = films[id]
  const info = community[id]
  const [history, setHistory] = useState(loadHistory)
  const [tab, setTab] = useState<(typeof tabs)[number]>('Popular')
  const [liked, setLiked] = useState<string[]>([])
  const entry: Entry | undefined = history[id]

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

  const mark = (value: Mark) => save({ ...entry, mark: value })
  // Marks are stored in swipe order, so only marked films and the next one up can be changed here.
  const canMark = id <= history.length

  const own = entry?.mark === 'seen' && entry.stars ? entry.stars : 0
  const spread = info.spread.map((count, i) => count + (own === 5 - i ? 1 : 0))
  const total = spread.reduce((sum, count) => sum + count, 0)
  const average = spread.reduce((sum, count, i) => sum + count * (5 - i), 0) / total
  const largest = Math.max(...spread)
  const reviews: Review[] = tab === 'Latest' ? [...info.reviews].sort((a, b) => b.date.localeCompare(a.date))
    : tab === 'Friends' ? info.reviews.filter((review) => review.friend)
      : [...info.reviews].sort((a, b) => b.likes - a.likes)

  return (
    <main className="mx-auto min-h-[var(--screen-height)] w-full max-w-[390px] px-5 pb-8 text-left">
      <button type="button" onClick={() => window.history.length > 1 ? window.history.back() : (window.location.hash = '#/films')} className="-ml-2 min-h-12 cursor-pointer px-2 text-base font-semibold">← Back</button>

      <header className="mt-1 grid grid-cols-[118px_minmax(0,1fr)] gap-4">
        <div className="self-start border-y-[10px] border-stock bg-stock px-1.5"><Thumbnail film={film} /></div>
        <div>
          <h1 className="font-title text-[28px] leading-[1.08] font-medium tracking-[-.03em]">{film.title}</h1>
          <p className="mt-2 text-sm text-secondary">{film.year} · {film.director}</p>
        </div>
      </header>

      <div className="mt-4">
        {entry?.mark === 'seen' ? (
          <div className={panel}>
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold">Seen</p>
              <div role="group" aria-label="Your rating" className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} aria-pressed={entry.stars === star} onClick={() => save({ ...entry, stars: entry.stars === star ? undefined : star })} className={`grid size-10 cursor-pointer place-items-center text-2xl ${star <= (entry.stars ?? 0) ? 'text-[#f6b23a]' : 'text-white/30'}`}>★</button>
                ))}
              </div>
            </div>
            <input aria-label="Your note" value={entry.note ?? ''} maxLength={42} placeholder="Add a little note…" onChange={(event) => save({ ...entry, note: event.target.value })} className="mt-1 h-11 w-full border-b border-white/30 font-hand text-[26px] placeholder:text-secondary" />
          </div>
        ) : canMark ? (
          <div className="flex gap-3">
            <button type="button" aria-pressed={entry?.mark === 'want'} onClick={() => mark('want')} className={whiteButton}>{entry?.mark === 'want' ? '✓ Want to' : '♡ Want to'}</button>
            <button type="button" onClick={() => mark('seen')} className={whiteButton}>☆ Seen it</button>
          </div>
        ) : <a href="#/" className={`${whiteButton} flex items-center justify-center`}>Swipe to mark this one</a>}
      </div>

      <section aria-label="Ratings" className={`${panel} mt-4`}>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="font-title text-[44px] leading-none">{average.toFixed(1)}</p>
            <Stars value={Number(average.toFixed(1))} className="text-sm" />
          </div>
          <div className="flex-1" aria-hidden="true">
            {spread.map((count, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-14 text-right text-[9px] leading-[11px] text-white/55">{'★'.repeat(5 - i)}</span>
                <span className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/12"><span className="block h-full rounded-full bg-[#f6b23a]" style={{ width: `${(count / largest) * 100}%` }} /></span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 border-t border-white/15 pt-3 text-sm text-secondary">{total.toLocaleString('en-US')} ratings · {(info.want + (entry?.mark === 'want' ? 1 : 0)).toLocaleString('en-US')} want to watch</p>
      </section>

      <section aria-labelledby="story" className="mt-6">
        <h2 id="story" className="text-lg font-semibold">Story</h2>
        <p className="mt-2 text-[15px] leading-relaxed">{info.story}</p>
      </section>

      <section aria-label="Reviews" className="-mx-5 mt-7 rounded-t-2xl bg-black/35 px-5 pt-2">
        <div className="flex items-center justify-between border-b border-white/15">
          <h2 className="text-lg font-semibold">Reviews</h2>
          <div role="group" aria-label="Sort reviews" className="flex">
            {tabs.map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className="min-h-12 cursor-pointer px-2.5 text-sm text-secondary aria-pressed:font-semibold aria-pressed:text-white">{name}</button>)}
          </div>
        </div>
        <ul>
          {reviews.map((review) => {
            const on = liked.includes(review.name)
            return (
              <li key={review.name} className="border-b border-white/10 py-4">
                <div className="flex items-center gap-2 text-sm">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/20 font-semibold uppercase">{review.name[0]}</span>
                  <span className="font-semibold">{review.name}</span>
                  <Stars value={review.stars} />
                  <time className="ml-auto text-xs text-secondary">{review.date}</time>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed">{review.text}</p>
                <button type="button" aria-pressed={on} onClick={() => setLiked((names) => on ? names.filter((n) => n !== review.name) : [...names, review.name])} className="mt-1 min-h-9 cursor-pointer text-sm text-secondary aria-pressed:text-[#f6b23a]">{on ? '♥' : '♡'} {review.likes + (on ? 1 : 0)}</button>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
