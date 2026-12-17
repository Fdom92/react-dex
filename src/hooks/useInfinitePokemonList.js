import { useEffect, useState } from 'react'
import { API_URL, getIdFromUrl, PAGE_SIZE } from '../constants'

// Lista para el scroll infinito. usePokemonList sustituye una página por otra;
// este acumula las páginas.
//
// Este hook es el dueño del estado: page y la lista nacen aquí, no me los pasan
// desde App. Devuelve los datos y la acción para cambiarlos (loadMore),
// igual que useLocalStorage devuelve [value, setValue].
export function useInfinitePokemonList() {
  // page solo vive aquí: App ya no lo necesita.
  const [page, setPage] = useState(0)
  // total = cuántos pokémon hay en la API (data.count), no cuántos llevo cargados.
  // Empieza en null = "aún no lo sé".
  const [total, setTotal] = useState(null)
  const [pokemonList, setPokemonList] = useState([])
  const [error, setError] = useState(null)

  // Forma funcional (prev => ...): quien llama a esto es el observador, que puede
  // tener una versión vieja de la función. Así no depende del page que recordaba.
  // CONCEPTO · Actualización funcional
  // setPage(page + 1) usa el page del render en que se creó la función.
  // setPage(prev => prev + 1) recibe el valor más reciente que tiene React.
  // Regla: si el valor nuevo depende del anterior, pasar una función.
  const loadMore = () => setPage(prev => prev + 1)
  // Derivado, fuera del efecto: cada página trae PAGE_SIZE. Si tengo menos de los
  // que tocan para esta página, es que sigue cargando.
  // Lo intenté con setLoading dentro del .then y salía mal: ahí dentro pokemonList
  // es la foto del render en que se creó el efecto (closure), no el valor nuevo.
  const loading = pokemonList.length < (page + 1) * PAGE_SIZE && !error

  // No uso useFetch aquí: devuelve null mientras carga y solo recuerda la última
  // respuesta. Necesito añadir justo cuando llega la página, y eso va en el .then.
  // Tampoco se puede llamar a un hook (usePokemonList) dentro del efecto:
  // los hooks solo van en el nivel superior.
  useEffect(() => {
    const controller = new AbortController()
    const offset = page * PAGE_SIZE
    const url = `${API_URL}/pokemon?limit=${PAGE_SIZE}&offset=${offset}`

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Error ${res.status}`)
        return res.json()
      })
      .then((data) => {
        const newPokemons = data.results.map(({ name, url }) => ({ id: getIdFromUrl(url), name }))
        // Añadir en vez de sustituir. Con prev para no leer pokemonList,
        // que aquí dentro estaría viejo.
        setPokemonList(prev => [...prev, ...newPokemons])
        setTotal(data.count)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setError(error)
      })

    // Importante en desarrollo: StrictMode lanza el efecto dos veces.
    // Abortando la primera, la página 0 no se añade duplicada.
    return () => controller.abort()
  }, [page])

  // Devuelvo pokemons (no pokemonList) porque App lo lee con ese nombre;
  // si no coincide, llega undefined.
  // hasMore: mientras no sepa el total, supongo que sí hay más.
  return { pokemons: pokemonList, total, error, loading, loadMore, hasMore: total === null || pokemonList.length < total }
}
