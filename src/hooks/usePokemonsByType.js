import { API_URL } from '../constants'
import { useFetch } from './useFetch'

export function usePokemonsByType(type) {
  const url = type ? `${API_URL}/type/${type}` : null
  const { data, loading, error } = useFetch(url)

  if (!data) return { names: null, loading, error }

  const names = data.pokemon.map(({ pokemon }) => pokemon.name)

  return { names, loading, error }
}
