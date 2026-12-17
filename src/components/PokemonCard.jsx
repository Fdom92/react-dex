import { usePokedex } from '../hooks/usePokedex'
import { PokemonImage } from './PokemonImage'

// Tarjeta de la lista.
//
// CONCEPTO · Componente y JSX
// Un componente es una función que recibe props y devuelve JSX. El nombre va
// en mayúscula para que React lo distinga de una etiqueta HTML. JSX es
// JavaScript, no HTML: por eso className en vez de class, y las llaves {}
// para meter cualquier expresión.
//
// CONCEPTO · Props
// Las props llegan como un único objeto; lo desestructuro en la firma.
// Son de solo lectura: esta tarjeta no decide si está seleccionada ni si es
// favorita, se lo dicen desde arriba (isSelected, isFavorite).
//
// CONCEPTO · Callbacks hacia el padre
// onSelect y onToggleFavorite son funciones que me pasan por props. Yo no
// cambio ningún estado: llamo a la función y el dueño del estado lo cambia
// (el PokedexProvider para la selección, App para los favoritos).
// Luego se repinta y me llegan props nuevas.
//
// onClick recibe una función: () => onSelect(id). Puse onClick={onSelect(...)}
// y eso la llamaba en cada render en vez de al hacer click.
//
// CONCEPTO · Clases condicionales
// El className es un string normal, así que lo monto con un template string
// y un ternario. Cambia la prop -> cambia el string -> React actualiza la clase.
//
// CONCEPTO · Eventos y propagación
// Los eventos suben por el DOM (burbujean): un click en el botón también
// llega al <li> que lo contiene. stopPropagation corta esa subida, así el
// click en la estrella no selecciona la tarjeta. El evento hay que recibirlo
// como parámetro de la función.
export function PokemonCard({ pokemon, isSelected, isFavorite, onSelect, onToggleFavorite }) {
  // shiny viene del contexto: antes bajaba por props desde App.
  const { shiny } = usePokedex()

  return (
    <li
      className={`card ${isSelected ? 'is-selected' : ''}`}
      onClick={() => onSelect(pokemon.id)}
    >
      <button
        className={`card-fav ${isFavorite ? 'is-favorite' : ''}`}
        onClick={(event) => { event.stopPropagation(); onToggleFavorite(pokemon.name) }}
      >
        {isFavorite ? '★' : '☆'}
      </button>
      <PokemonImage key={`${pokemon.id}-${shiny}`} id={pokemon.id} shiny={shiny} alt={pokemon.name} />
      <span className='card-id'>#{String(pokemon.id).padStart(4, '0')}</span>
      <strong className='card-name'>{pokemon.name}</strong>
    </li>
  )
}
