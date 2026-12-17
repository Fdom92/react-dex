import { PokemonCard } from './PokemonCard'

// Lista paginada. Ya no se usa en App (la sustituyó PokemonInfiniteList).
// Queda como referencia.
// isSelected e isFavorite se calculan por tarjeta y son booleanos. Pasando
// selected o favorites enteros, todas las tarjetas salían marcadas
// (un string o un array, aunque esté vacío, cuentan como true).
export function PokemonList({ pokemons, loading, error, selected, favorites, onSelect, onToggleFavorite }) {

  // Returns tempranos para que no salgan "Cargando..." y "No hay datos" a la vez
  // (me pasaba cuando lo hacía todo con &&).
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
