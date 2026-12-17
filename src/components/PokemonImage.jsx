import { useState } from 'react'
import { getImageUrl } from '../constants'

export function PokemonImage({ id, shiny, alt }) {
  const [tries, setTries] = useState(0)

  const urls = shiny
    ? [getImageUrl(id, true), getImageUrl(id, false), null]
    : [getImageUrl(id, false), null]
  const src = urls[tries]

  if (!src) return <div className='pokemon-image-missing' role='img' aria-label={alt}>?</div>

  return (
    <img
      src={src}
      alt={alt}
      onError={() => {
        if (tries < urls.length - 1) {
          setTries(prev => prev + 1)
        }
      }}
    />
  )
}
