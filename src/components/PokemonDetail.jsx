import { usePokedex } from '../hooks/usePokedex'
import { usePokemon } from '../hooks/usePokemon'
import { EvolutionDetail } from './EvolutionDetail'
import { PokemonImage } from './PokemonImage'

// Panel lateral con el detalle del pokémon seleccionado.
// No recibe props: lee del contexto qué pokémon está seleccionado y pide sus
// datos él mismo. Antes App llamaba a usePokemon y me pasaba pokemon,
// loading y error.
export function PokemonDetail() {
  const { shiny, selected } = usePokedex()
  // selected empieza en null: hasta que haya uno, usePokemon no pide nada.
  const { pokemon, loading, error } = usePokemon(selected)

  // CONCEPTO · Renderizado condicional
  // Un componente es una función: puede devolver un JSX distinto según el caso.
  // Con return temprano, lo de abajo ni se ejecuta, así que más abajo puedo usar
  // pokemon.types sin miedo a que pokemon sea null.
  // Todos dentro del <aside> para que el panel no desaparezca.
  // Los hooks van siempre ANTES de estos returns.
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

  // CONCEPTO · Composición
  // <EvolutionDetail> va dentro de este componente como una pieza más.
  // Como está después de los returns tempranos, solo se monta cuando hay
  // pokémon; al cambiar de pokémon le llega otra prop y su hook pide otra cadena.
  //
  // height viene en decímetros y weight en hectogramos: entre 10 para metros y kilos.
  // La clase type-${type} da el color de cada tipo.
  // key con el nombre del tipo / de la stat, no con el índice.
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
