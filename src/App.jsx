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

// ---------------------------------------------------------------------------
// MAPA DE LA APP: quién tiene el estado y por dónde viaja
//
//   PokedexProvider  (contexto: shiny, selected + toggleShiny, selectPokemon)
//    │
//    └── App  (estado: search, type, onlyFavorites, favorites)
//         │   (hooks: useInfinitePokemonList -> pokemons, loading, hasMore, loadMore)
//         │   (contexto: shiny, toggleShiny -> botón Shiny)
//         │
//         ├── Filters              recibe: search, type, onlyFavorites
//         │                        avisa:  onSearchChange, onTypeChange, onOnlyFavoritesChange
//         │
//         ├── PokemonInfiniteList  recibe: pokemons (ya filtrados), favorites, loading, hasMore
//         │    │                   avisa:  onToggleFavorite, onLoadMore
//         │    │                   contexto: selected, selectPokemon
//         │    │
//         │    └── PokemonCard     recibe: pokemon, isSelected, isFavorite
//         │                        avisa:  onSelect, onToggleFavorite
//         │                        contexto: shiny
//         │
//         └── PokemonDetail        sin props. contexto: selected, shiny
//              │                   pide sus datos él mismo con usePokemon(selected)
//              │
//              └── EvolutionDetail recibe: pokemon. contexto: shiny, selectPokemon
//                                  pide sus datos él mismo con useEvolution(pokemon)
//
// TRES FORMAS DE MOVER DATOS
//   1. Props: los datos BAJAN de padre a hijo. Un hijo no puede cambiar
//      una prop: es de solo lectura.
//   2. Callbacks: los avisos SUBEN. El padre le pasa al hijo una función
//      (onToggleFavorite, onLoadMore...) y el hijo la llama cuando pasa algo.
//      El estado lo cambia siempre su dueño; el hijo solo avisa.
//   3. Contexto: para lo que necesitan componentes lejanos entre sí
//      (shiny, selected). Se lee con usePokedex() sin pasar por los de en medio.
//
// QUÉ PASA AL HACER CLICK EN UNA TARJETA (ej: pikachu, id 25)
//   1. PokemonCard: el onClick del <li> llama a onSelect(25).
//   2. Esa función es selectPokemon, que PokemonInfiniteList sacó del contexto.
//   3. selectPokemon hace setSelected dentro de PokedexProvider -> cambia el
//      value del contexto -> se repintan los componentes que lo leen.
//   4. PokemonInfiniteList recalcula isSelected de cada tarjeta (solo una a true).
//   5. PokemonDetail lee selected = 25; usePokemon(selected) recibe una
//      url nueva y devuelve loading: true -> pinta "Cargando...".
//   6. Después de pintar se ejecutan los efectos: el de useFetch lanza el fetch.
//   7. Llega la respuesta -> setResult dentro de useFetch -> se repinta
//      PokemonDetail (el estado de un hook es del componente que lo llama).
//   8. Ahora usePokemon devuelve el pokémon -> PokemonDetail pinta el detalle.
//   Pulsar una evolución o una forma en el detalle hace lo mismo desde el
//   paso 3: EvolutionDetail llama a selectPokemon(id) directamente.
//
// QUÉ PROVOCA UN REPINTADO
//   - Un setState (useState), también si está dentro de un custom hook.
//   - Que se repinte el padre: sus hijos se vuelven a ejecutar con las props nuevas.
//   - Que cambie el value de un contexto: se repinta quien lo lee.
//   NO lo provoca: cambiar un ref (.current) ni una variable normal.
//
// QUÉ ES "REPINTAR"
//   Volver a ejecutar la función del componente de arriba abajo. Las variables
//   normales se crean de cero; useState y useRef devuelven lo que tenían guardado.
//   React compara el JSX nuevo con el anterior y solo toca en el DOM lo que cambió.
// ---------------------------------------------------------------------------

// Aquí viven los filtros y los favoritos.
// Los hooks traen los datos; los componentes solo pintan.
function App() {
  // --- Contexto ---
  const { shiny, toggleShiny } = usePokedex()

  // --- Estado ---
  // CONCEPTO · useState
  // Devuelve [valor, setter]. Durante un render el valor no cambia: es una
  // constante de ESE render. El setter no modifica la variable; le pide a React
  // otro render, y en ese render useState devuelve el valor nuevo.
  //
  // CONCEPTO · Levantar el estado
  // search lo necesitan dos sitios: Filters (para pintar el input) y el
  // filtrado de la lista. Entre hermanos no se pueden pasar datos, así que el
  // estado vive en el padre común y baja a los dos. Lo mismo con favorites.
  // (selected también empezó aquí; ahora está en el contexto.)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  // Como useState, pero persiste en localStorage.
  const [favorites, setFavorites] = useLocalStorage(FAVORITES_KEY, [])

  // --- Datos ---
  // search cambia en cada tecla (el input responde al momento);
  // debouncedSearch cambia 300 ms después, y es el que uso para filtrar.
  const debouncedSearch = useDebounce(search, 300)
  // La lista y loadMore vienen del hook; page ya no está en App.
  const { pokemons, loading, error, hasMore, loadMore } = useInfinitePokemonList()
  const byType = usePokemonsByType(type)

  // --- Derivado ---
  // CONCEPTO · Estado derivado
  // Si algo se puede calcular a partir de props o estado, no va en otro useState.
  // Funciona solo: cambia search, type, favorites o pokemons -> App se repinta
  // -> esta línea se vuelve a ejecutar con los valores nuevos. Nunca se queda
  // desincronizada, que es lo que pasaría con un estado aparte.
  //
  // Los nombres de la API van en minúsculas: paso a minúsculas la búsqueda,
  // no el nombre. byType.names es null si no hay tipo elegido.
  // Con scroll infinito, si el filtro deja pocos resultados el centinela sigue
  // visible y se van cargando páginas hasta el final.
  const filteredPokemons = pokemons.filter((pokemon) => {
    const matchesSearch = pokemon.name.includes(debouncedSearch.trim().toLowerCase())
    const matchesFavorites = !onlyFavorites || favorites.includes(pokemon.name)
    const matchesType = !byType.names || byType.names.includes(pokemon.name)

    return matchesSearch && matchesFavorites && matchesType
  })

  // --- Handlers ---
  // CONCEPTO · Inmutabilidad
  // React decide si hay que repintar comparando el valor nuevo con el anterior
  // por referencia. Un array mutado con push sigue siendo el mismo objeto:
  // React cree que nada cambió. Un array nuevo es otra referencia -> repinta.
  //
  // filter y spread crean un array nuevo, como el [...board] del tic-tac-toe.
  // filter se queda con los que cumplen la condición: !== para quitar uno
  // (puse === y borraba todos los demás).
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
