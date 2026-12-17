import { useState } from 'react'
import { FAVORITES_KEY } from './constants'
import { useDebounce } from './hooks/useDebounce'
import { useInfinitePokemonList } from './hooks/useInfinitePokemonList'
import { useLocalStorage } from './hooks/useLocalStorage'
import { usePokedex } from './hooks/usePokedex'
import { usePokemonsByType } from './hooks/usePokemonsByType'
import { Filters } from './components/Filters'
import { PokemonDetail } from './components/PokemonDetail'
import { PokemonInfiniteList } from './components/PokemonInfiniteList'
import './App.css'

function App() {
  const { shiny, toggleShiny } = usePokedex()

  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [favorites, setFavorites] = useLocalStorage(FAVORITES_KEY, [])

  const debouncedSearch = useDebounce(search, 300)
  const { pokemons, loading, error, hasMore, loadMore } = useInfinitePokemonList()
  const byType = usePokemonsByType(type)

  const filteredPokemons = pokemons.filter((pokemon) => {
    const matchesSearch = pokemon.name.includes(debouncedSearch.trim().toLowerCase())
    const matchesFavorites = !onlyFavorites || favorites.includes(pokemon.name)
    const matchesType = !byType.names || byType.names.includes(pokemon.name)

    return matchesSearch && matchesFavorites && matchesType
  })

  const toggleFavorite = (name) => {
    if (favorites.includes(name)) {
      setFavorites(favorites.filter(fav => fav !== name))
    } else {
      setFavorites([...favorites, name])
    }
  }

  return (
    <main className='app'>
      <header className='app-header'>
        <h1>Pokédex</h1>
        <button
          className={`toggle ${shiny ? 'is-active' : ''}`}
          aria-pressed={shiny}
          onClick={toggleShiny}
        >
          ✨ Shiny
        </button>
        <Filters
          search={search}
          onSearchChange={setSearch}
          type={type}
          onTypeChange={setType}
          onlyFavorites={onlyFavorites}
          onOnlyFavoritesChange={setOnlyFavorites}
        />
      </header>

      <section className='app-content'>
        <PokemonInfiniteList
          pokemons={filteredPokemons}
          loading={loading || byType.loading}
          error={error || byType.error}
          favorites={favorites}
          hasMore={hasMore}
          onToggleFavorite={toggleFavorite}
          onLoadMore={loadMore}
        />

        <PokemonDetail />
      </section>
    </main>
  )
}

export default App
