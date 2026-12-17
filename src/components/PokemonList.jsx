import { PokemonCard } from './PokemonCard'

export function PokemonList({ pokemons, loading, error, selected, favorites, onSelect, onToggleFavorite }) {

  if (loading) return <p className='status'>Cargando...</p>
  if (error) return <p className='status is-error'>{error.message}</p>
  if (pokemons.length === 0) return <p className='status'>No hay datos que mostrar</p>

  return<>
    {pokemons && pokemons.length > 0 && 
      <ul className='list'>
        {pokemons.map((pokemon) => <PokemonCard key={pokemon.id} pokemon={pokemon} isSelected={pokemon.name === selected} isFavorite={favorites.includes(pokemon.name)} onSelect={onSelect} onToggleFavorite={onToggleFavorite}></PokemonCard>)}
      </ul>
    }
  </>
}
