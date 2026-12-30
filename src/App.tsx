import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { films } from './films'
import type { Film } from './films'
import Profile from './Profile'
import FilmPage from './FilmPage'
import Library from './Library'
import { loadHistory, saveHistory } from './filmHistory'
import type { Mark } from './filmHistory'

const actions = [
  { id: 'want', label: 'Want to', ink: 'later' },
  { id: 'skip', label: 'Skip', ink: 'pass' },
  { id: 'seen', label: 'Seen it', ink: 'seen' },
] as const

type Drag = { x: number; y: number }
const origin: Drag = { x: 0, y: 0 }
const threshold = 80
const filmStillSheet = `${import.meta.env.BASE_URL}film-stills.webp`
const markImages: Partial<Record<Mark, string>> = {
  want: `${import.meta.env.BASE_URL}marks/heart.png`,
  skip: `${import.meta.env.BASE_URL}marks/cross.png`,
  seen: `${import.meta.env.BASE_URL}marks/tick.png`,
}
const slots = [null, ...films, null]

function interpret({ x, y }: Drag): { mark: Mark | null; distance: number } {
  if (Math.abs(x) >= Math.abs(y) && x !== 0) return { mark: x > 0 ? 'seen' : 'want', distance: Math.abs(x) }
  return y > 0 ? { mark: 'skip', distance: y } : { mark: null, distance: 0 }
}

function Ink({ mark, dark = false }: { mark: Mark; dark?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const image = dark ? markImages[mark]?.replace(/marks\/(\w+)/, 'marks/ink-$1') : markImages[mark]
  return image && image !== failedSrc ? (
    <img src={image} alt="" draggable={false} onError={() => setFailedSrc(image)} className="size-full object-contain" />
  ) : (
    <span className="font-hand leading-none">{actions.find(({ id }) => id === mark)?.ink}</span>
  )
}

function Still({ film, blank = false }: { film: Film; blank?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (blank) return <div className="absolute inset-0 bg-stock" />
  return (
    <div className="absolute inset-0 overflow-hidden bg-page shadow-[0_0_0_1px_#2a1c16] [container-type:size]">
      {failed ? (
        <span className="grid h-full place-items-center px-4 text-center text-sm text-secondary">Still unavailable</span>
      ) : (
        <div className="absolute top-1/2 left-1/2 h-[max(100cqh,88.9cqw)] w-[max(100cqw,112.5cqh)] -translate-1/2 overflow-hidden">
          <img
            src={filmStillSheet}
            alt={film.description}
            draggable={false}
            onError={() => setFailed(true)}
            className="pointer-events-none absolute h-[400%] w-[200%] max-w-none select-none"
            style={{ left: `${(film.still % 2) * -100}%`, top: `${Math.floor(film.still / 2) * -100}%` }}
          />
        </div>
      )}
    </div>
  )
}

function Sprockets() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col items-center justify-around py-1">
      {Array.from({ length: 7 }, (_, i) => <span key={i} className="h-[15px] w-[11px] rounded-[2px] border border-[#2c1e17] bg-page shadow-[inset_0_1px_2px_#060404]" />)}
    </div>
  )
}

function FilmGrain() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 size-full opacity-[.24] mix-blend-soft-light">
      <defs>
        <filter id="film-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".83" numOctaves={3} seed={17} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter="url(#film-grain)" />
    </svg>
  )
}

const destinations = [
  { id: 'swipe', href: '#/', label: 'Swipe' },
  { id: 'films', href: '#/films', label: 'Your films' },
  { id: 'profile', href: '#/profile', label: 'Profile' },
] as const

type Destination = typeof destinations[number]['id']

function AppNavigation({ active, tinted }: { active: Destination; tinted: boolean }) {
  const light = true
  return (
    <nav aria-label="Main navigation" className={`fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] ${light ? `border-[#cbbdb5] ${tinted ? 'bg-wash' : 'bg-profile-paper'} text-profile-ink` : 'border-[#cbbdb5] bg-page text-secondary'}`}>
      <ul className="mx-auto grid h-[59px] max-w-[560px] grid-cols-3 px-2">
        {destinations.map(({ id, href, label }) => (
          <li key={id} className="min-w-0">
            <a href={href} aria-current={active === id ? 'page' : undefined} className={`group relative flex h-full items-center justify-center px-1 text-center text-sm font-semibold focus-visible:outline-offset-[-4px] ${light ? 'hover:text-profile-red aria-[current=page]:text-profile-red' : 'hover:text-paper aria-[current=page]:text-amber'}`}>
              <span aria-hidden="true" className="absolute top-0 left-1/2 hidden h-0.5 w-7 -translate-x-1/2 bg-current group-aria-[current=page]:block" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash)
  const choosingFilms = route === '#/films/select'
  const filmMatch = route.match(/^#\/film\/(\d+)$/)
  const filmId = filmMatch && Number(filmMatch[1]) < films.length ? Number(filmMatch[1]) : null
  const active: Destination = route === '#/profile' ? 'profile' : filmId !== null || route === '#/films' || route === '#/profile/films' || choosingFilms ? 'films' : 'swipe'
  const tinted = active === 'swipe' || filmId !== null

  useEffect(() => {
    const updateRoute = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  return (
    <div className={`min-h-svh pb-[var(--app-nav)] [--app-nav:calc(60px+env(safe-area-inset-bottom))] [--screen-height:calc(100svh-var(--app-nav))] ${active === 'profile' ? 'bg-profile-paper' : tinted ? 'bg-wash' : 'bg-page'}`}>
      {filmId !== null ? <FilmPage key={filmId} id={filmId} /> : active === 'profile' ? <Profile /> : active === 'films' ? <Library key={choosingFilms ? 'select' : 'browse'} startSelecting={choosingFilms} /> : <SwipeScreen />}
      <AppNavigation active={active} tinted={tinted} />
    </div>
  )
}

function SwipeScreen() {
  const [history, setHistory] = useState(loadHistory)
  const [drag, setDrag] = useState(origin)
  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState<Mark | null>(null)
  const [ratingIndex, setRatingIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState({ stars: 0, note: '' })
  const gesture = useRef<{ x: number; y: number; time: number; pointer: number } | null>(null)
  const timers = useRef<number[]>([])
  const locked = useRef(false)
  const starGroup = useRef<HTMLDivElement>(null)
  const seenButton = useRef<HTMLButtonElement>(null)
  const undoButton = useRef<HTMLButtonElement>(null)
  const focusAfterRating = useRef(false)
  const index = ratingIndex ?? history.length
  const current = films[index]
  const rating = ratingIndex !== null
  const { mark: liveMark, distance } = interpret(drag)
  const progress = Math.min(distance / threshold, 1)
  const highlight = pending ?? (rating ? null : liveMark)
  const highlightProgress = pending ? 1 : progress

  useEffect(() => {
    saveHistory(history)
  }, [history])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  // Tint the page with the colour of the film in front; other screens stay plain.
  useEffect(() => {
    const root = document.documentElement
    if (current) root.style.setProperty('--wash', current.wash)
    else root.style.removeProperty('--wash')
    return () => { root.style.removeProperty('--wash') }
  }, [current])

  useEffect(() => {
    if (rating) starGroup.current?.focus({ preventScroll: true })
    else if (focusAfterRating.current) {
      focusAfterRating.current = false
      ;(seenButton.current ?? undoButton.current)?.focus({ preventScroll: true })
    }
  }, [rating])

  function commit(mark: Mark) {
    if (locked.current || rating || !current) return
    locked.current = true
    setDragging(false)
    setDrag(origin)
    const nextHistory = [...history, { mark }]
    saveHistory(nextHistory)
    const advance = () => {
      setHistory(nextHistory)
      setPending(null)
      if (mark === 'seen') {
        setDraft({ stars: 0, note: '' })
        setRatingIndex(history.length)
      }
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      advance()
      locked.current = false
    } else {
      setPending(mark)
      timers.current = [
        window.setTimeout(advance, 210),
        window.setTimeout(() => { locked.current = false; timers.current = [] }, 510),
      ]
    }
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || locked.current || !current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { x: event.clientX, y: event.clientY, time: performance.now(), pointer: event.pointerId }
    setDragging(true)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.pointer !== event.pointerId) return
    setDrag({ x: event.clientX - start.x, y: event.clientY - start.y })
  }

  function end(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const start = gesture.current
    if (!start || start.pointer !== event.pointerId) return
    gesture.current = null
    setDragging(false)
    setDrag(origin)
    if (cancelled) return
    const { mark, distance } = interpret({ x: event.clientX - start.x, y: event.clientY - start.y })
    const speed = distance / Math.max(performance.now() - start.time, 1)
    if (mark && (distance >= threshold || (distance >= 24 && speed >= 0.55))) {
      // While rating, any swipe means "save and move on".
      if (rating) finishRating(true)
      else commit(mark)
    }
  }

  function undo() {
    if (locked.current || gesture.current || !history.length) return
    setRatingIndex(null)
    setHistory((items) => items.slice(0, -1))
  }

  function finishRating(save: boolean) {
    if (ratingIndex === null) return
    if (save) {
      setHistory((items) => items.map((item, i) => i === ratingIndex ? {
        ...item, stars: draft.stars || undefined, note: draft.note.trim(),
      } : item))
    }
    focusAfterRating.current = true
    setRatingIndex(null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && rating) {
      finishRating(false)
      return
    }
    if (rating && (event.target as HTMLElement).tagName !== 'INPUT' && ['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      finishRating(true)
      return
    }
    if (rating || event.repeat || event.altKey || event.ctrlKey || event.metaKey || gesture.current) return
    const mark = event.key === 'ArrowLeft' ? 'want' : event.key === 'ArrowRight' ? 'seen' : event.key === 'ArrowDown' ? 'skip' : null
    if (mark) {
      event.preventDefault()
      commit(mark)
    }
  }

  return (
    <main onKeyDown={onKeyDown} className="mx-auto flex min-h-[var(--screen-height)] w-full max-w-[390px] flex-col items-center text-center">
      <p id="gesture-help" className="sr-only">Swipe left to mark Want to, right for Seen it, or down to skip. You can also use the arrow keys or the buttons below.</p>
      <section aria-label="Film strip" aria-describedby="gesture-help" style={{ '--below': rating ? '262px' : '210px', '--at': index } as CSSProperties} className="[transition:--below_480ms_cubic-bezier(.45,0,.2,1),--at_480ms_cubic-bezier(.45,0,.2,1)] motion-reduce:[transition:none] relative isolate h-[var(--strip)] w-[calc(100%-16px)] overflow-hidden bg-stock shadow-[inset_1px_0_#2b1c17,inset_-1px_0_#2b1c17] [--pitch:calc(var(--still)+14px)] [--strip:clamp(340px,calc(var(--screen-height)_-_var(--below)),580px)] [--still:clamp(240px,calc(var(--strip)_-_200px),380px)] [--track-top:calc(50%_-_var(--still)/2_-_var(--pitch))]">
        <FilmGrain />
        <div
          className="absolute inset-x-0 top-[var(--track-top)]"
          style={{ transform: 'translateY(calc(var(--pitch) * var(--at) * -1))' }}
        >
          {slots.map((film, slot) => {
            const filmIndex = slot - 1
            const active = filmIndex === index
            const entry = history[filmIndex]
            const peek = Math.abs(filmIndex - index) <= 1
            const storedNote = rating && active ? draft.note : entry?.note
            return (
              <div key={film?.title ?? (slot === 0 ? 'leader' : 'end')} className="relative grid h-[var(--pitch)] grid-cols-[20px_minmax(0,1fr)_20px] items-start">
                <Sprockets />
                {film && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-[21px] bottom-0 flex h-[14px] items-center justify-between font-mono text-xs leading-none tracking-[.08em] text-[#a97950]">
                    <span>{String(slot).padStart(2, '0')}A</span>
                    <span>35 MM</span>
                  </div>
                )}
                <div
                  aria-hidden={!peek || undefined}
                  onPointerDown={active && film ? start : undefined}
                  onPointerMove={active && film ? move : undefined}
                  onPointerUp={active && film ? end : undefined}
                  onPointerCancel={active && film ? (event) => end(event, true) : undefined}
                  onLostPointerCapture={active && film ? (event) => end(event, true) : undefined}
                  className={`relative h-[var(--still)] select-none ${active ? 'z-10' : ''} ${active && film ? 'touch-none cursor-grab active:cursor-grabbing' : ''} ${dragging && active ? '' : 'transition-transform duration-[210ms] ease-[cubic-bezier(.2,1.28,.45,1)]'}`}
                  style={active ? { transform: `translate(${drag.x * 0.78}px, ${drag.y * 0.72}px) rotate(${Math.max(-12, Math.min(12, drag.x / 13))}deg)` } : undefined}
                >
                  {film ? <Still film={film} blank={entry?.mark === 'skip'} /> : slot === 0 ? (
                    <div aria-hidden="true" className="contents"><Still film={films[7]} /></div>
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-stock">
                      <span className="font-title text-[38px] italic text-paper">Fin.</span>
                    </div>
                  )}
                  {!active && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-stock/60 backdrop-saturate-[.7]" />}
                  {entry && !(active && pending) && (
                    <span aria-label={actions.find(({ id }) => id === entry.mark)?.label} role="img" className="absolute right-2 bottom-2 flex size-9 items-center justify-center bg-stock p-1 text-[26px] text-amber">
                      <Ink mark={entry.mark} />
                    </span>
                  )}
                  {storedNote && entry?.mark === 'seen' && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0">
                      {(
                        <span className={`ml-2 block w-fit max-w-[calc(100%-64px)] -rotate-2 bg-stock/90 px-2 py-1 text-left font-hand text-[25px] leading-[.86] break-words text-paper mb-3`}>{storedNote}</span>
                      )}
                    </div>
                  )}
                  {active && highlight && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute flex items-center justify-center text-amber ${pending ? 'right-2 bottom-2 size-9 bg-stock p-1 text-[26px] transition-[top,left,transform,font-size,width,height] duration-[210ms]' : 'top-1/2 left-1/2 h-[116px] w-[148px] -translate-1/2 text-[86px]'} `}
                      style={pending ? { animation: 'ink-settle 210ms cubic-bezier(.2,.8,.3,1) both' } : {
                        clipPath: highlight === 'skip' ? `inset(0 0 ${(1 - progress) * 100}% 0)` : highlight === 'want' ? `inset(0 0 0 ${(1 - progress) * 100}%)` : `inset(0 ${(1 - progress) * 100}% 0 0)`,
                        textShadow: '0 2px 5px #060404',
                      }}
                    >
                      <Ink mark={highlight} />
                    </div>
                  )}
                </div>
                <Sprockets />
              </div>
            )
          })}
        </div>
      </section>

      <div aria-live="polite" aria-atomic="true" className="relative mt-3 w-full px-5">
        <h1 className="font-title text-[28px] leading-[1.12] font-medium tracking-[-0.035em]">{current ? <a href={`#/film/${index}`} className="cursor-pointer">{current.title} <span aria-hidden="true" className="text-secondary">›</span></a> : 'End of the reel'}</h1>
        <p className="mt-1 text-[15px] leading-5 text-secondary">
          {current ? <>{current.year}<span className="mx-2.5" aria-hidden="true">·</span>{current.director}</> : 'All eight films marked.'}
        </p>
      </div>

      {rating ? (
        <form id="rating-form" className="mt-2 flex w-full max-w-[342px] flex-col items-center px-4 [animation:rise_480ms_cubic-bezier(.45,0,.2,1)_both]" onSubmit={(event) => { event.preventDefault(); finishRating(true) }}>
          <p className="font-hand text-[30px] leading-none text-amber">how was it?</p>
          <div ref={starGroup} tabIndex={-1} role="group" aria-label="Rating out of five" className="flex !outline-none">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} aria-pressed={draft.stars === star} onClick={() => setDraft({ ...draft, stars: draft.stars === star ? 0 : star })} className="group grid size-11 cursor-pointer place-items-center">
                <img src={`${import.meta.env.BASE_URL}marks/star.png`} alt="" draggable={false} className={`size-9 object-contain transition-[filter,opacity,scale] group-hover:scale-115 ${star <= draft.stars ? '' : 'star-off opacity-35'}`} />
              </button>
            ))}
          </div>
          <label className="relative w-full border-b border-secondary">
            <span className="sr-only">Film note, 42 characters maximum</span>
            <input value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} maxLength={42} placeholder="A little note…" className="h-10 w-full pr-[52px] text-sm placeholder:text-secondary" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 flex h-10 items-center text-sm text-secondary">{draft.note.length}/42</span>
          </label>
        </form>
      ) : current ? (
        <div aria-label="Mark film" role="group" className="mt-2.5 grid w-[calc(100%-48px)] [animation:fade-in_420ms_ease-out_both] grid-cols-3 gap-2">
          {actions.map(({ id, label }) => {
            const selected = highlight === id
            return (
              <button
                key={id}
                ref={id === 'seen' ? seenButton : undefined}
                type="button"
                onClick={() => { if (!gesture.current) commit(id) }}
                className="group flex min-h-[72px] min-w-11 cursor-pointer flex-col items-center justify-center gap-0.5 text-sm font-medium text-paper hover:text-amber"
              >
                <span aria-hidden="true" className={`flex h-12 w-[70px] items-center justify-center text-[41px] text-amber motion-safe:transition-[transform,opacity] motion-safe:duration-150 ${id === 'want' ? '-rotate-[9deg]' : id === 'seen' ? '-rotate-[6deg]' : '-rotate-[3deg]'}`} style={{ scale: selected ? 1 + highlightProgress * 0.23 : 1, opacity: highlight && !selected ? 1 - highlightProgress * 0.53 : 1 }}>
                  <Ink mark={id} />
                </span>
                <span style={{ color: highlight && !selected ? 'var(--color-secondary)' : undefined }}>{label}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      <footer className="mt-auto flex h-12 w-[calc(100%-48px)] shrink-0 items-center justify-between border-t border-[#cbbdb5] text-sm font-semibold">
        <button ref={undoButton} type="button" onClick={undo} disabled={!history.length} className="min-h-11 min-w-11 text-left text-secondary enabled:cursor-pointer enabled:hover:text-paper disabled:opacity-35">← Undo</button>
        {rating && <button type="submit" form="rating-form" className="min-h-11 min-w-11 cursor-pointer text-right text-amber">{draft.stars || draft.note.trim() ? 'Save' : 'Next film'} →</button>}
      </footer>
    </main>
  )
}
