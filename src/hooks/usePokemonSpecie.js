import { useFetch } from './useFetch'

export function usePokemonSpecie(pokemon) {
  const specieDataUrl = pokemon ? pokemon.speciesUrl : null
  const { data, loading, error } = useFetch(specieDataUrl)

  if (data) {
    return { specie: data, loading, error }
  } else {
    return { specie: null, loading, error }
  }
}
