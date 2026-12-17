import { API_URL } from '../constants'
import { useFetch } from './useFetch'

// Detalle de un pokémon por id. Con id null (nada seleccionado)
// la url es null y useFetch no pide nada.
//
// Antes pedía por nombre. Lo cambié a id porque las evoluciones traen el
// nombre de la ESPECIE, que en 37 casos no coincide con el del pokémon:
// /pokemon/wormadam da 404 (se llama wormadam-plant), pero /pokemon/413 funciona.
// El id de una especie es el mismo que el de su pokémon por defecto.
//
// CONCEPTO · Hooks que usan otros hooks
// Este hook no tiene estado propio: lo tiene useFetch. Aquí solo decido la url
// y doy forma a los datos. Capas: useFetch sabe pedir; usePokemon sabe qué es
// un pokémon; el componente solo sabe pintar.
export function usePokemon(id) {
  const url = id ? `${API_URL}/pokemon/${id}` : null
  const { data, loading, error } = useFetch(url)

  // Transformo la respuesta aquí para que el componente reciba datos limpios
  // y no tenga que conocer la forma de la API.
  // types viene como [{ type: { name } }] y stats como [{ base_stat, stat: { name } }].
  // Al principio los pasaba tal cual y React rompía con
  // "Objects are not valid as a React child".
  if (data) {
    const pokemonData = {
      id: data.id,
      name: data.name,
      height: data.height,
      weight: data.weight,
      types: data.types.map(({ type }) => type.name),
      stats: data.stats.map(({ base_stat, stat }) => ({ name: stat.name, value: base_stat })),
      // url de la especie tal cual la da la API; la usa usePokemonSpecie.
      speciesUrl: data.species.url,
    }

    return { pokemon: pokemonData, loading, error }
  } else {
    return { pokemon: null, loading, error }
  }
}
