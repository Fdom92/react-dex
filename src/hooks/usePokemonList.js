import { useFetch } from './useFetch'
import { API_URL, getIdFromUrl, PAGE_SIZE } from '../constants';

// Versión paginada: una página sustituye a la otra.
// Ya no se usa en App (la sustituyó useInfinitePokemonList). Queda como referencia.
export function usePokemonList(page) {

  // Como la url cambia al cambiar page, useFetch relanza su efecto solo.
  // Aquí no hace falta ningún useEffect.
  const offset = page * PAGE_SIZE;
  const url = `${API_URL}/pokemon?limit=${PAGE_SIZE}&offset=${offset}`
  const { data, loading, error } = useFetch(url)

  // data es null hasta que llega la respuesta. No hace falta otro useState:
  // se calcula a partir de lo que ya guarda useFetch. Lo intenté con un estado
  // propio que nunca actualizaba y siempre devolvía la lista vacía.
  if (!data) return { pokemons: [], total: 0, loading, error }

  // La lista solo trae { name, url }. El id lo saco del final de la url;
  // lo necesito para la imagen y para la key. Ojo: es results, no result.
  const pokemons = data.results.map(({ name, url }) => ({ id: getIdFromUrl(url), name }))

  return { pokemons: pokemons, total: data.count, loading, error }
}
