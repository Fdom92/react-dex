import { useEffect, useState } from 'react'
import { API_URL, getIdFromUrl, PAGE_SIZE } from '../constants'

export function useInfinitePokemonList() {
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(null)
  const [pokemonList, setPokemonList] = useState([])
  const [error, setError] = useState(null)

  const loadMore = () => setPage(prev => prev + 1)
  const loading = pokemonList.length < (page + 1) * PAGE_SIZE && !error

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
        setPokemonList(prev => [...prev, ...newPokemons])
        setTotal(data.count)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setError(error)
      })

    return () => controller.abort()
  }, [page])

  return { pokemons: pokemonList, total, error, loading, loadMore, hasMore: total === null || pokemonList.length < total }
}
