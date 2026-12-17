import { getIdFromUrl } from '../constants'
import { useFetch } from './useFetch'
import { usePokemonSpecie } from './usePokemonSpecie'

// La cadena de evoluciones es un árbol: cada nodo tiene species y evolves_to
// (array con los siguientes). Lo aplano con recursión a [{ id, name, label }].
// Mi primer intento solo miraba un nivel y se dejaba fuera a charizard.
// Limitación: con ramas (eevee) salen todas en fila, como si fueran una tras otra.
export function flattenChain(node) {
  // evolution_details está vacío en la forma base.
  // label = nivel si lo hay; si no, el objeto; si no, el trigger.
  // (pichu -> pikachu es por amistad y la API lo da como "level-up" sin nivel.)
  const details = node.evolution_details[0]
  const label = details?.min_level
    ? `Nv. ${details.min_level}`
    : details?.item?.name.replaceAll('-', ' ') ?? details?.trigger?.name.replaceAll('-', ' ') ?? null
  const current = { id: getIdFromUrl(node.species.url), name: node.species.name, label }

  return [current, ...node.evolves_to.flatMap(flattenChain)]
}

// Evoluciones y formas alternativas de un pokémon.
//
// Dos peticiones encadenadas: especie -> url de la cadena -> cadena.
// Mientras la primera no llega, evolutionUrl es null y el segundo useFetch espera.
// Lo intenté con `pokemon ? useFetch(...) : null` y eso es un hook condicional
// (prohibido). El hook se llama siempre; lo condicional es la url.
//
// CONCEPTO · Reglas de los hooks
// React no identifica los hooks por nombre sino por el ORDEN en que se llaman
// en cada render (1º, 2º, 3º...). Si un hook se llama unas veces sí y otras
// no, las posiciones se descuadran y React devuelve el estado equivocado.
// Por eso: siempre en el nivel superior, nunca dentro de if, bucles,
// callbacks ni efectos.
export function useEvolution(pokemon) {
  // Sintaxis propiedad: nombreNuevo. useFetch devuelve data/loading/error; si
  // desestructuro con otro nombre sin renombrar, sale undefined (me pasó con
  // evolutionData: los datos llegaban, pero yo leía una propiedad que no existía).
  const { specie, loading: specieLoading, error: specieError } = usePokemonSpecie(pokemon)
  const evolutionUrl = specie ? specie.evolution_chain.url : null
  const { data, loading: chainLoading, error: chainError } = useFetch(evolutionUrl)

  // Está cargando si carga cualquiera de las dos; igual con el error.
  const loading = specieLoading || chainLoading
  const error = specieError || chainError

  // Formas (mega, gmax, gorras de pikachu...). Vienen en la misma respuesta de
  // la especie, en varieties: no hace falta otra petición.
  // filter se queda con las que cumplen: !is_default para quitar el pokémon
  // base, que ya sale en la cadena (lo puse sin negar y solo salía el base).
  // Cada forma lleva tres cosas:
  //   id    -> para la imagen y para seleccionarla
  //   name  -> nombre completo (charizard-mega-x); va en el aria-label
  //   label -> el corto, sin el prefijo de la especie (mega-x); es lo que se pinta
  // Al principio name era el corto y, al seleccionar por nombre, la API no lo
  // encontraba. Ahora se selecciona por id, pero conservo los dos textos.
  // Dependen solo de specie, no de data: por eso se calculan fuera del if
  // y van en los dos return.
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
