import { getIdFromUrl } from '../constants'
import { useFetch } from './useFetch'
import { usePokemonSpecie } from './usePokemonSpecie'

export function flattenChain(node) {
  const details = node.evolution_details[0]
  const label = details?.min_level
    ? `Nv. ${details.min_level}`
    : details?.item?.name.replaceAll('-', ' ') ?? details?.trigger?.name.replaceAll('-', ' ') ?? null
  const current = { id: getIdFromUrl(node.species.url), name: node.species.name, label }

  return [current, ...node.evolves_to.flatMap(flattenChain)]
}

export function useEvolution(pokemon) {
  const { specie, loading: specieLoading, error: specieError } = usePokemonSpecie(pokemon)
  const evolutionUrl = specie ? specie.evolution_chain.url : null
  const { data, loading: chainLoading, error: chainError } = useFetch(evolutionUrl)

  const loading = specieLoading || chainLoading
  const error = specieError || chainError

  const varieties = specie ? specie.varieties.filter(v => !v.is_default) : []
  const forms = varieties.map(v => ({
    id: getIdFromUrl(v.pokemon.url),
    name: v.pokemon.name,
    label: v.pokemon.name.replace(`${specie.name}-`, ''),
  }))

  if (data) {
    return { evolutions: flattenChain(data.chain), forms, loading, error }
  } else {
    return { evolutions: [], forms, loading, error }
  }
}
