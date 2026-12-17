import { useFetch } from './useFetch'

// Primer paso para las evoluciones: la especie trae la url de la cadena
// de evolución (evolution_chain.url) y las formas alternativas (varieties).
//
// Uso la url que ya da la API (pokemon.speciesUrl) en vez de construirla con
// el nombre. Con el nombre daba 404 en las formas: charizard-mega-x no es una
// especie, pertenece a la especie charizard.
export function usePokemonSpecie(pokemon) {
  const specieDataUrl = pokemon ? pokemon.speciesUrl : null
  const { data, loading, error } = useFetch(specieDataUrl)

  if (data) {
    return { specie: data, loading, error }
  } else {
    return { specie: null, loading, error }
  }
}
