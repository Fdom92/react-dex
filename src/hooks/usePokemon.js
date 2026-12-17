import { API_URL } from '../constants'
import { useFetch } from './useFetch'

export function usePokemon(id) {
  const url = id ? `${API_URL}/pokemon/${id}` : null
  const { data, loading, error } = useFetch(url)

  if (data) {
    const pokemonData = {
      id: data.id,
      name: data.name,
      height: data.height,
      weight: data.weight,
      types: data.types.map(({ type }) => type.name),
      stats: data.stats.map(({ base_stat, stat }) => ({ name: stat.name, value: base_stat })),
      speciesUrl: data.species.url,
    }

    return { pokemon: pokemonData, loading, error }
  } else {
    return { pokemon: null, loading, error }
  }
}
