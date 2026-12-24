import { useState } from 'react'
import { films } from './films'
import Thumbnail from './Thumbnail'
import { loadProfile } from './profileData'
import type { Playlist } from './profileData'

const sample = {
  name: ['Nina', 'Park'],
  line: 'I always stay through the credits.',
  seen: [0, 1, 3, 4, 6],
  want: [2, 5, 7],
}

const assetRoot = import.meta.env.BASE_URL
const headingStyle = 'font-title text-[38px] leading-none font-bold tracking-[-.055em]'
const navStyle = 'inline-flex min-h-11 items-center text-sm font-semibold underline decoration-current/55 underline-offset-[5px] hover:text-profile-red'

function Portrait() {
  const [failed, setFailed] = useState(false)
  return failed ? (
    <div className="grid aspect-[4/3] w-full place-items-center bg-[#e5ddd5] text-sm">Portrait unavailable</div>
  ) : (
    <img src={`${assetRoot}sample-portrait.webp`} alt="Sample portrait of Nina Park outside a café" width={1024} height={768} onError={() => setFailed(true)} className="aspect-[4/3] w-full object-cover" />
  )
}

function Perforations() {
  return (
    <div aria-hidden="true" className="flex h-[15px] items-center justify-around">
      {[0, 1, 2, 3, 4].map((hole) => <span key={hole} className="h-[6px] w-[9px] rounded-[1px] bg-profile-paper" />)}
    </div>
  )
}

function PlaylistStrip({ playlist }: { playlist: Playlist }) {
  return (
    <article className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3 pr-6">
        <h3 className="text-base font-semibold">{playlist.name}</h3>
        <span className="shrink-0 text-sm text-[#635a55]">{playlist.films.length} {playlist.films.length === 1 ? 'film' : 'films'}</span>
      </div>
      <div role="region" aria-label={`${playlist.name} film strip, scroll for more films`} tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-profile-red [scrollbar-color:#807470_#161314] [scrollbar-width:thin]">
        <ul className="flex w-max gap-2 bg-stock px-2">
          {playlist.films.map((id) => (
            <li key={id} className="w-[132px] shrink-0">
              <Perforations />
              <Thumbnail film={films[id]} />
              <span className="sr-only">{films[id].title}</span>
              <Perforations />
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default function Profile() {
  const [copied, setCopied] = useState(false)
  const [{ top, playlists }] = useState(loadProfile)
  const counts = [
    { name: 'Seen', count: sample.seen.length },
    { name: 'To watch', count: sample.want.length },
    { name: 'Playlists', count: playlists.length },
  ]

  return (
    <div className="min-h-[var(--screen-height)] bg-profile-paper text-profile-ink">
      <main className="mx-auto max-w-[560px] pb-8">
        <div className="flex items-center justify-between gap-4 px-6 pt-3">
          <p className="text-sm font-semibold tracking-[.1em] uppercase">Sample profile</p>
          <button type="button" onClick={() => setCopied(true)} className={`${navStyle} cursor-pointer text-profile-red`}>
            <span aria-live="polite">{copied ? 'Link copied' : 'Share profile'}</span>
          </button>
        </div>

        <header className="px-6 pt-8">
          <div className="mb-7 grid grid-cols-[minmax(0,1fr)_70px] items-end gap-2">
            <h1 className="font-title text-[clamp(76px,32.82vw,128px)] leading-[.74] font-black tracking-[-.082em] text-profile-red [font-optical-sizing:auto] max-[359px]:text-[28vw]">
              {sample.name.map((word) => <span className="block" key={word}>{word}{' '}</span>)}
            </h1>
            <dl className="grid gap-2.5 border-l border-[#cbbdb5] pl-2.5 pb-0.5">
              {counts.map(({ name, count }) => (
                <div key={name} className="flex flex-col-reverse">
                  <dt className="text-sm leading-[1.15]">{name}</dt>
                  <dd className="font-title text-[27px] leading-none font-bold text-profile-red">{String(count).padStart(2, '0')}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure>
            <Portrait />
            <figcaption className="mt-2 text-center font-hand text-[31px] leading-[.95] text-profile-red">{sample.line}</figcaption>
          </figure>
        </header>

        <section aria-labelledby="top-films" className="mx-6 mt-9 border-t border-[#cbbdb5] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 id="top-films" className={headingStyle}>Top films</h2>
            <a href="#/films/select" className={`${navStyle} text-profile-red`}>Choose top films</a>
          </div>
          {top.length ? (
            <div className="mt-4 grid grid-cols-2 gap-x-4">
              {[0, 1].map((column) => (
                <div className={`flex min-w-0 flex-col gap-5 ${column === 1 ? 'pt-10' : ''}`} key={column}>
                  {top.filter((_, index) => index % 2 === column).map(({ film: id, note }) => (
                    <figure key={id}>
                      <Thumbnail film={films[id]} />
                      <figcaption className="pt-2">
                        <h3 className="font-title text-[21px] leading-[1.05] font-bold tracking-[-.035em]">{films[id].title}</h3>
                        <p className="mt-1 text-sm text-[#635a55]">{films[id].year}</p>
                        <p className="mt-1 font-hand text-[25px] leading-[.9] text-profile-red">{note}</p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          ) : <p className="mt-3 text-sm text-[#635a55]">No top films picked yet.</p>}
        </section>

        <section aria-labelledby="playlists" className="mt-8">
          <div className="mx-6 border-t border-[#cbbdb5] pt-4">
            <h2 id="playlists" className={headingStyle}>Playlists</h2>
          </div>
          {playlists.length ? (
            <div className="mt-4 grid grid-cols-1 gap-5 pl-6">
              {playlists.map((playlist) => <PlaylistStrip key={playlist.id} playlist={playlist} />)}
            </div>
          ) : <p className="mx-6 mt-3 text-sm text-[#635a55]">No playlists yet. This is where they’ll go.</p>}
        </section>

        <section aria-labelledby="watch-list" className="mx-6 mt-8 border-t border-[#cbbdb5] pt-4">
          <h2 id="watch-list" className={headingStyle}>Want to watch</h2>
          <ul className="mt-4 grid grid-cols-3 gap-3">
            {sample.want.map((id) => (
              <li key={id} className="min-w-0">
                <div className="relative">
                  <Thumbnail film={films[id]} />
                  <span aria-hidden="true" className="absolute right-1 bottom-1 grid size-6 place-items-center bg-profile-red text-base leading-none text-profile-paper">♥</span>
                </div>
                <p className="mt-1.5 text-sm leading-tight font-medium">{films[id].title}</p>
              </li>
            ))}
          </ul>
        </section>

      </main>
    </div>
  )
}
