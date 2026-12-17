import { useState } from 'react'
import { getImageUrl } from '../constants'

// Imagen de un pokémon con reservas: si la url falla, prueba la siguiente.
//   shiny activado: shiny -> normal -> hueco con "?"
//   shiny apagado:  normal -> hueco con "?"
//
// No hace falta preguntar a la API si la imagen existe: el <img> lanza
// onError cuando la url da 404, y ahí paso a la siguiente.
//
// El único estado es tries (cuántas han fallado). La url se calcula a partir
// de tries: es estado derivado. Primero la guardé en otro useState y no se
// enteraba cuando cambiaban id o shiny.
//
// Las urls no se pueden repetir en la lista: si la siguiente es el mismo
// texto, React no toca el <img>, el navegador no recarga y onError no vuelve
// a saltar (me pasó con shiny apagado: se quedaba el icono roto).
//
// Hay 4 formas (koraidon y miraidon) sin ninguna imagen en la API. Para esas
// el último paso no es una imagen sino un <div>; role='img' y aria-label
// hacen que un lector de pantalla lo siga anunciando como imagen.
//
// CONCEPTO · key para reiniciar el estado
// Quien me usa pone key={`${id}-${shiny}`}. Al cambiar la key, React tira
// este componente y crea uno nuevo, con tries a 0. Sin eso, tries se quedaba
// pegado: tras un pokémon sin imagen, el siguiente salía con la de reserva.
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
