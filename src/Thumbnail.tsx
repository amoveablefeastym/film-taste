import { useState } from 'react'
import type { Film } from './films'

export default function Thumbnail({ film, decorative = false }: { film: Film; decorative?: boolean }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="relative aspect-[6/5] w-full overflow-hidden bg-[#e5ddd5]">
      {failed ? (
        <span className="absolute inset-0 grid place-items-center p-1 text-center text-sm text-profile-ink">Still unavailable</span>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}film-stills.webp`}
          alt={decorative ? '' : film.description}
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute h-[400%] w-[200%] max-w-none"
          style={{ left: `${(film.still % 2) * -100}%`, top: `${Math.floor(film.still / 2) * -100}%` }}
        />
      )}
    </div>
  )
}
