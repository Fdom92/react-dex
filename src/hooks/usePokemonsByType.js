import { API_URL } from '../constants'
import { useFetch } from './useFetch'

// Nombres de todos los pokémon de un tipo. La lista normal no trae los tipos,
// por eso hace falta esta petición aparte.
// Con type '' no pide nada y names es null = "sin filtro".
export function usePokemonsByType(type) {
  const url = type ? `${API_URL}/type/${type}` : null
  const { data, loading, error } = useFetch(url)

  if (!data) return { names: null, loading, error }

  const names = data.pokemon.map(({ pokemon }) => pokemon.name)

  return { names, loading, error }
}
