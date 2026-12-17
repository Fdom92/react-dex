import { useFetch } from './useFetch'
import { API_URL, getIdFromUrl, PAGE_SIZE } from '../constants';

export function usePokemonList(page) {

  const offset = page * PAGE_SIZE;
  const url = `${API_URL}/pokemon?limit=${PAGE_SIZE}&offset=${offset}`
  const { data, loading, error } = useFetch(url)

  if (!data) return { pokemons: [], total: 0, loading, error }

  const pokemons = data.results.map(({ name, url }) => ({ id: getIdFromUrl(url), name }))

  return { pokemons: pokemons, total: data.count, loading, error }
}
