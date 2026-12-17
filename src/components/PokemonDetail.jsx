import { usePokedex } from '../hooks/usePokedex'
import { usePokemon } from '../hooks/usePokemon'
import { EvolutionDetail } from './EvolutionDetail'
import { PokemonImage } from './PokemonImage'

export function PokemonDetail() {
  const { shiny, selected } = usePokedex()
  const { pokemon, loading, error } = usePokemon(selected)

  if (loading) {
    return (
      <aside className='detail'>
        <p className='status'>Cargando...</p>
      </aside>
    )
  }
  if (error) {
    return (
      <aside className='detail'>
        <p className='status is-error'>{error.message}</p>
      </aside>
    )
  }
  if (!pokemon) {
    return (
      <aside className='detail'>
        <p className='status'>Selecciona un pokemon</p>
      </aside>
    )
  }

  return (
    <aside className='detail'>
      <PokemonImage key={`${pokemon.id}-${shiny}`} id={pokemon.id} shiny={shiny} alt={pokemon.name} />
      <h2>{pokemon.name}</h2>
      <ul className='detail-types'>
        {pokemon.types.map((type) => (
          <li className={`type type-${type}`} key={type}>{type}</li>
        ))}
      </ul>
      <p className='detail-size'>Height {pokemon.height / 10}m / Weight {pokemon.weight / 10}kgs</p>
      <ul className='detail-stats'>
        {pokemon.stats.map((stat) => (
          <li key={stat.name}>
            <span>{stat.name}</span>
            <progress max='255' value={stat.value} />
            <span>{stat.value}</span>
          </li>
        ))}
      </ul>
      <EvolutionDetail pokemon={pokemon} />
    </aside>
  )
}
