import { usePokedex } from '../hooks/usePokedex'
import { PokemonImage } from './PokemonImage'

export function PokemonCard({ pokemon, isSelected, isFavorite, onSelect, onToggleFavorite }) {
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
